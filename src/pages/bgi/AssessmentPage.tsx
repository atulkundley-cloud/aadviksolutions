import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Globe, Save } from 'lucide-react';
import { useBgiAuth } from '../../context/BgiAuthContext';
import { bgiApi } from '../../lib/bgiApi';
import { BGI_FALLBACK_CATALOG } from '../../lib/bgiFallbackCatalog';
import {
  ASSESSMENT_UI,
  AssessmentLang,
  CATEGORY_HI,
  QUESTION_HI,
  SECTION_HI,
} from '../../lib/assessmentI18n';
import { Button } from '../../components/ui/Button';

const LANG_KEY = 'aadvik_assessment_lang';

export const AssessmentPage: React.FC = () => {
  const { user, loading: authLoading } = useBgiAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [lang, setLang] = useState<AssessmentLang>(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      return saved === 'hi' ? 'hi' : 'en';
    } catch {
      return 'en';
    }
  });
  const t = ASSESSMENT_UI[lang];

  const switchLang = (next: AssessmentLang) => {
    setLang(next);
    try { localStorage.setItem(LANG_KEY, next); } catch {}
  };

  const [categories, setCategories] = useState<any[]>(BGI_FALLBACK_CATALOG.categories);
  const [selectedCategory, setSelectedCategory] = useState('cat-retail');
  const [submissionId, setSubmissionId] = useState<string | null>(params.get('submission'));
  const [sections, setSections] = useState<any[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    document.title = 'Business Health Assessment — Aadvik Solutions';
    if (!authLoading && !user) {
      navigate('/business-consulting/login');
      return;
    }
    if (!user) return;

    Promise.all([bgiApi.getCatalog(), bgiApi.getProfile()]).then(([catData, profData]) => {
      setCategories(catData.categories || BGI_FALLBACK_CATALOG.categories);
      const defaultCat = profData.profile?.category_id || 'cat-retail';
      setSelectedCategory(defaultCat);

      const resumeId = params.get('submission');
      if (resumeId) {
        bgiApi.getSubmission(resumeId).then((res) => {
          setSubmissionId(res.submission.id);
          setSelectedCategory(res.submission.category_id || defaultCat);
          setAnswers(res.answers || {});
        }).catch(() => {});
      }
    }).catch(() => {});
  }, [user, authLoading, navigate, params]);

  useEffect(() => {
    if (!selectedCategory || !user) return;
    bgiApi.getQuestionnaire(selectedCategory).then((data) => {
      setSections(data.sections || []);
    }).catch(() => {});
  }, [selectedCategory, user]);

  // Flatten visible questions into a single effortless one-at-a-time list
  const flatQuestions = useMemo(() => {
    const list: any[] = [];
    sections.forEach((sec, secIdx) => {
      (sec.questions || []).forEach((q: any) => {
        if (q.depends_on_question_id && answers[q.depends_on_question_id] !== q.depends_on_value) {
          return;
        }
        list.push({ ...q, sectionTitle: sec.title, sectionId: sec.id, sectionIdx: secIdx });
      });
    });
    return list;
  }, [sections, answers]);

  const safeIdx = Math.min(qIndex, Math.max(0, flatQuestions.length - 1));
  const currentQ = flatQuestions[safeIdx];

  const startAssessment = async () => {
    setSaving(true);
    try {
      const data = await bgiApi.createSubmission(selectedCategory);
      setSubmissionId(data.submission.id);
      setQIndex(0);
      setAnswers({});
    } catch (e: any) {
      setStatusMsg(e.message || 'Could not start assessment.');
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async (nextAnswers = answers, nextIdx = safeIdx) => {
    if (!submissionId) return;
    setSaving(true);
    try {
      const secIdx = flatQuestions[nextIdx]?.sectionIdx ?? 0;
      await bgiApi.saveAnswers(submissionId, nextAnswers, secIdx);
      setStatusMsg(t.savedMsg);
      setTimeout(() => setStatusMsg(''), 1800);
    } catch {}
    finally {
      setSaving(false);
    }
  };

  const handleAnswer = (qId: string, val: string, autoAdvance = false) => {
    const nextAnswers = { ...answers, [qId]: val };
    setAnswers(nextAnswers);
    if (autoAdvance && safeIdx < flatQuestions.length - 1) {
      setTimeout(() => {
        setQIndex((prev) => Math.min(prev + 1, flatQuestions.length - 1));
      }, 220);
    }
  };

  const handleSubmit = async () => {
    if (!submissionId) return;
    setSubmitting(true);
    try {
      const res = await bgiApi.submitAssessment(submissionId, answers);
      navigate(`/business-consulting/reports/${res.result.id}`);
    } catch (e: any) {
      setStatusMsg(e.message || 'Submission failed.');
      setSubmitting(false);
    }
  };

  const LangToggle = () => (
    <div className="inline-flex items-center gap-1 p-1 rounded-full bg-slate-100 border border-slate-200">
      <Globe className="w-3.5 h-3.5 text-slate-500 ml-2 mr-0.5" />
      <button
        type="button"
        onClick={() => switchLang('en')}
        className={`px-2.5 py-1 rounded-full text-xs font-bold transition-colors ${
          lang === 'en' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => switchLang('hi')}
        className={`px-2.5 py-1 rounded-full text-xs font-bold transition-colors ${
          lang === 'hi' ? 'bg-[#FF6B00] text-white shadow-sm' : 'text-slate-500 hover:text-slate-900'
        }`}
      >
        हिंदी
      </button>
    </div>
  );

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA] text-sm text-slate-500">
        {t.loading}
      </div>
    );
  }

  // Step 0: Compact, no-scroll category picker
  if (!submissionId) {
    return (
      <div className="min-h-[calc(100vh-80px)] mt-20 bg-[#FAFAFA] flex items-center justify-center px-4 py-4">
        <div className="w-full max-w-4xl bg-white border border-slate-200 rounded-2xl p-5 sm:p-7 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#EA580C]">{t.step1Eyebrow}</p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 mt-0.5">{t.step1Title}</h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">{t.step1Desc}</p>
            </div>
            <LangToggle />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 my-4">
            {categories.map((cat) => {
              const label = lang === 'hi' ? (CATEGORY_HI[cat.id]?.name || cat.name) : cat.name;
              const selected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`text-left px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-all ${
                    selected
                      ? 'border-[#FF6B00] bg-orange-50 text-slate-950 ring-1 ring-[#FF6B00]/30'
                      : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
            <p className="text-[11px] text-slate-500">{t.disclaimer}</p>
            <Button variant="primary" size="md" onClick={startAssessment} loading={saving}>
              {t.beginBtn} <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const progressPct = flatQuestions.length > 0 ? Math.round(((safeIdx + 1) / flatQuestions.length) * 100) : 0;
  const qHi = currentQ ? QUESTION_HI[currentQ.id] : undefined;
  const qText = (lang === 'hi' && qHi?.text) ? qHi.text : currentQ?.question_text;
  const qHelp = (lang === 'hi' && qHi?.help) ? qHi.help : currentQ?.help_text;
  const secTitle = currentQ
    ? (lang === 'hi' ? (SECTION_HI[currentQ.sectionId] || currentQ.sectionTitle) : currentQ.sectionTitle)
    : '';
  const isLast = safeIdx >= flatQuestions.length - 1;

  // Focused, zero-scroll, one-question-at-a-time viewport layout
  return (
    <div className="min-h-[calc(100vh-80px)] mt-20 bg-[#FAFAFA] flex items-center justify-center px-4 py-4">
      <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-sm flex flex-col overflow-hidden">
        {/* Top Compact Progress Header */}
        <div className="px-5 sm:px-7 pt-4 pb-3 border-b border-slate-100">
          <div className="flex items-center justify-between gap-3 mb-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#EA580C] truncate">
                {secTitle}
              </span>
              {currentQ?.category_id && (
                <span className="px-2 py-0.5 rounded bg-orange-50 text-[#EA580C] border border-orange-100 text-[10px] font-bold shrink-0">
                  {t.industryBadge}
                </span>
              )}
            </div>
            <LangToggle />
          </div>

          <div className="flex items-center gap-3">
            <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#FF6B00] rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="text-xs font-bold text-slate-600 shrink-0">
              {t.questionOf} {safeIdx + 1} {t.of} {flatQuestions.length}
            </span>
          </div>
        </div>

        {/* Single Question Body (Zero Scroll!) */}
        <div className="px-5 sm:px-7 py-6 min-h-[280px] flex flex-col justify-center">
          {currentQ ? (
            <div className="space-y-5">
              <div>
                <h1 className="font-display text-xl sm:text-2xl font-bold text-slate-950 leading-snug">
                  {qText}
                </h1>
                {qHelp && <p className="text-xs sm:text-sm text-slate-500 mt-1.5">{qHelp}</p>}
              </div>

              {(currentQ.question_type === 'multiple_choice' || currentQ.question_type === 'yes_no') && (
                <div className={`grid gap-2.5 ${currentQ.question_type === 'yes_no' ? 'grid-cols-2' : 'grid-cols-1'}`}>
                  {(currentQ.options || []).map((opt: any) => {
                    const selected = answers[currentQ.id] === opt.value;
                    const optLabel = lang === 'hi'
                      ? (opt.value === 'yes' ? t.yes : opt.value === 'no' ? t.no : (qHi?.options?.[opt.value] || opt.label))
                      : opt.label;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleAnswer(currentQ.id, opt.value, true)}
                        className={`text-left px-4 py-3 rounded-xl border text-sm transition-all flex items-center justify-between gap-3 ${
                          selected
                            ? 'border-[#FF6B00] bg-orange-50 text-slate-950 font-bold ring-1 ring-[#FF6B00]/25'
                            : 'border-slate-200 hover:border-slate-400 text-slate-700 font-medium bg-white'
                        }`}
                      >
                        <span>{optLabel}</span>
                        <span className={`w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center ${
                          selected ? 'border-[#FF6B00]' : 'border-slate-300'
                        }`}>
                          {selected && <span className="w-2 h-2 rounded-full bg-[#FF6B00]" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {currentQ.question_type === 'rating_scale' && (
                <div className="space-y-2.5">
                  <div className="grid grid-cols-5 gap-2.5">
                    {[1, 2, 3, 4, 5].map((num) => {
                      const selected = answers[currentQ.id] === String(num);
                      return (
                        <button
                          key={num}
                          type="button"
                          onClick={() => handleAnswer(currentQ.id, String(num), true)}
                          className={`h-14 rounded-xl border text-lg font-bold transition-all ${
                            selected
                              ? 'border-[#FF6B00] bg-[#FF6B00] text-white shadow-sm'
                              : 'border-slate-200 hover:border-[#FF6B00] text-slate-800 bg-white'
                          }`}
                        >
                          {num}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-xs text-slate-500 text-center">{t.ratingHint}</p>
                </div>
              )}

              {currentQ.question_type === 'numeric' && (
                <input
                  type="number"
                  min={currentQ.numeric_min ?? 0}
                  max={currentQ.numeric_max ?? 100}
                  value={answers[currentQ.id] || ''}
                  onChange={(e) => handleAnswer(currentQ.id, e.target.value, false)}
                  placeholder={`${t.numericPlaceholder} (${currentQ.numeric_min ?? 0} – ${currentQ.numeric_max ?? 100})`}
                  className="w-full px-4 py-3 text-base rounded-xl border border-slate-300 focus:border-[#FF6B00] focus:outline-none"
                />
              )}
            </div>
          ) : (
            <p className="text-sm text-slate-500 text-center">{t.noQuestions}</p>
          )}
        </div>

        {/* Sticky Bottom Navigation Bar */}
        <div className="px-5 sm:px-7 py-3.5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              disabled={safeIdx === 0}
              onClick={() => setQIndex((prev) => Math.max(0, prev - 1))}
            >
              <ArrowLeft className="w-4 h-4" /> {t.prevBtn}
            </Button>
            <Button variant="ghost" size="sm" onClick={() => handleSave(answers, safeIdx)} loading={saving}>
              <Save className="w-3.5 h-3.5" /> {statusMsg || t.saveBtn}
            </Button>
            <Link to="/dashboard" className="hidden sm:inline-block text-xs font-medium text-slate-500 hover:text-slate-800 px-2">
              {t.exitToDashboard}
            </Link>
          </div>

          {!isLast ? (
            <Button
              variant="primary"
              size="sm"
              onClick={() => setQIndex((prev) => Math.min(prev + 1, flatQuestions.length - 1))}
            >
              {t.nextBtn} <ArrowRight className="w-4 h-4" />
            </Button>
          ) : (
            <Button variant="primary" size="sm" loading={submitting} onClick={handleSubmit}>
              {t.finishBtn} <CheckCircle2 className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
