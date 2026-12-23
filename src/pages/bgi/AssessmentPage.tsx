import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Save, ShieldAlert } from 'lucide-react';
import { useBgiAuth } from '../../context/BgiAuthContext';
import { bgiApi } from '../../lib/bgiApi';
import { Button } from '../../components/ui/Button';

export const AssessmentPage: React.FC = () => {
  const { user, loading: authLoading } = useBgiAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [submissionId, setSubmissionId] = useState<string | null>(params.get('submission'));
  const [sections, setSections] = useState<any[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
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
      setCategories(catData.categories || []);
      const defaultCat = profData.profile?.category_id || 'cat-retail';
      setSelectedCategory(defaultCat);

      const resumeId = params.get('submission');
      if (resumeId) {
        bgiApi.getSubmission(resumeId).then((res) => {
          setSubmissionId(res.submission.id);
          setSelectedCategory(res.submission.category_id || defaultCat);
          setCurrentIdx(res.submission.current_section_index || 0);
          setAnswers(res.answers || {});
        }).catch(() => {});
      }
    }).catch(() => {});
  }, [user, authLoading, navigate, params]);

  useEffect(() => {
    if (!selectedCategory) return;
    bgiApi.getQuestionnaire(selectedCategory).then((data) => {
      setSections(data.sections || []);
    }).catch(() => {});
  }, [selectedCategory]);

  const startAssessment = async () => {
    setSaving(true);
    try {
      const data = await bgiApi.createSubmission(selectedCategory);
      setSubmissionId(data.submission.id);
      setCurrentIdx(0);
      setAnswers({});
    } catch (e: any) {
      setStatusMsg(e.message || 'Could not start assessment.');
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async (nextIdx = currentIdx) => {
    if (!submissionId) return;
    setSaving(true);
    setStatusMsg('');
    try {
      await bgiApi.saveAnswers(submissionId, answers, nextIdx);
      setStatusMsg('Progress saved.');
      setTimeout(() => setStatusMsg(''), 2500);
    } catch (e: any) {
      setStatusMsg(e.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async () => {
    if (!submissionId) return;
    setSubmitting(true);
    setStatusMsg('');
    try {
      const res = await bgiApi.submitAssessment(submissionId, answers);
      navigate(`/business-consulting/reports/${res.result.id}`);
    } catch (e: any) {
      setStatusMsg(e.message || 'Submission failed.');
      setSubmitting(false);
    }
  };

  if (authLoading || !user) {
    return <div className="min-h-screen pt-32 text-center text-sm text-slate-500">Loading assessment...</div>;
  }

  // Step 0: Select industry & start
  if (!submissionId) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] pt-28 pb-20 px-4">
        <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">Step 1 · Select Business Category</p>
          <h1 className="font-display text-3xl font-bold text-slate-950 mt-2">Start Your Industry-Specific Assessment</h1>
          <p className="text-sm text-slate-600 mt-2">
            Your questionnaire adapts to your selected industry so every question and recommendation fits your actual business model.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`text-left p-4 rounded-xl border transition-colors ${
                  selectedCategory === cat.id
                    ? 'border-[#FF6B00] bg-orange-50/50 ring-1 ring-[#FF6B00]/30'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <p className="font-bold text-sm text-slate-900">{cat.name}</p>
                <p className="text-xs text-slate-500 mt-1">{cat.description}</p>
              </button>
            ))}
          </div>

          <div className="mt-6 p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-2.5 text-xs text-slate-600">
            <ShieldAlert className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" />
            <span>
              <strong>Note:</strong> This is a self-reported business health assessment for operational insight—not an audited financial or professional certification.
            </span>
          </div>

          <div className="mt-6 flex justify-end">
            <Button variant="primary" size="lg" onClick={startAssessment} loading={saving}>
              Begin Assessment <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const activeSection = sections[currentIdx];
  const progressPct = sections.length > 0 ? Math.round(((currentIdx + 1) / sections.length) * 100) : 0;

  const isQuestionVisible = (q: any) => {
    if (!q.depends_on_question_id) return true;
    return answers[q.depends_on_question_id] === q.depends_on_value;
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] pt-28 pb-20 px-4">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Progress */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-2">
              <span>Assessment Progress</span>
              <span>{progressPct}%</span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div className="h-full bg-[#FF6B00] transition-all duration-300" style={{ width: `${progressPct}%` }} />
            </div>

            <div className="mt-5 space-y-1">
              {sections.map((sec, idx) => {
                const answeredInSec = sec.questions.filter((q: any) => answers[q.id] !== undefined && answers[q.id] !== '').length;
                const active = idx === currentIdx;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => {
                      handleSave(idx);
                      setCurrentIdx(idx);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left text-xs transition-colors ${
                      active ? 'bg-orange-50 text-[#EA580C] font-bold' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span className="truncate">{idx + 1}. {sec.title}</span>
                    {answeredInSec > 0 ? (
                      <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#FF6B00]' : 'text-emerald-600'}`} />
                    ) : (
                      <span className="text-[10px] text-slate-400">{sec.weight}%</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-4 text-xs text-slate-500 leading-relaxed">
            Self-reported assessment. Your answers are saved locally in SQLite so you can resume anytime from your dashboard.
          </div>
        </aside>

        {/* Main Question Area */}
        <main className="lg:col-span-8">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
            {activeSection ? (
              <>
                <div className="flex items-center justify-between pb-5 border-b border-slate-100">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
                      Dimension {currentIdx + 1} of {sections.length} · Weight {activeSection.weight}%
                    </p>
                    <h2 className="font-display text-2xl font-bold text-slate-950 mt-1">{activeSection.title}</h2>
                    <p className="text-sm text-slate-500 mt-1">{activeSection.description}</p>
                  </div>
                </div>

                <div className="space-y-8 py-6">
                  {activeSection.questions.filter(isQuestionVisible).map((q: any) => (
                    <div key={q.id} className="space-y-3">
                      <div>
                        <label className="text-sm font-bold text-slate-900 block">
                          {q.question_text}
                          {q.category_id && (
                            <span className="ml-2 px-2 py-0.5 rounded text-[10px] font-bold bg-orange-50 text-[#EA580C] border border-orange-100">
                              Industry Specific
                            </span>
                          )}
                        </label>
                        {q.help_text && <p className="text-xs text-slate-500 mt-1">{q.help_text}</p>}
                      </div>

                      {(q.question_type === 'multiple_choice' || q.question_type === 'yes_no') && (
                        <div className={`grid gap-2.5 ${q.question_type === 'yes_no' ? 'grid-cols-2 max-w-sm' : 'grid-cols-1'}`}>
                          {(q.options || []).map((opt: any) => {
                            const selected = answers[q.id] === opt.value;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => setAnswers({ ...answers, [q.id]: opt.value })}
                                className={`text-left px-4 py-3 rounded-xl border text-sm transition-colors flex items-center justify-between ${
                                  selected
                                    ? 'border-[#FF6B00] bg-orange-50/60 text-slate-950 font-semibold'
                                    : 'border-slate-200 hover:border-slate-300 text-slate-700'
                                }`}
                              >
                                <span>{opt.label}</span>
                                <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                                  selected ? 'border-[#FF6B00]' : 'border-slate-300'
                                }`}>
                                  {selected && <span className="w-2 h-2 rounded-full bg-[#FF6B00]" />}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {q.question_type === 'rating_scale' && (
                        <div className="flex flex-wrap gap-2">
                          {[1, 2, 3, 4, 5].map((num) => {
                            const selected = answers[q.id] === String(num);
                            return (
                              <button
                                key={num}
                                type="button"
                                onClick={() => setAnswers({ ...answers, [q.id]: String(num) })}
                                className={`w-12 h-12 rounded-xl border font-bold text-sm transition-colors ${
                                  selected
                                    ? 'border-[#FF6B00] bg-[#FF6B00] text-white'
                                    : 'border-slate-200 hover:border-slate-400 text-slate-700'
                                }`}
                              >
                                {num}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {q.question_type === 'numeric' && (
                        <input
                          type="number"
                          min={q.numeric_min ?? 0}
                          max={q.numeric_max ?? 100}
                          value={answers[q.id] || ''}
                          onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                          placeholder={`Enter value (${q.numeric_min ?? 0} - ${q.numeric_max ?? 100})`}
                          className="w-full max-w-xs px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:border-[#FF6B00] focus:outline-none"
                        />
                      )}
                    </div>
                  ))}
                </div>

                {/* Controls */}
                <div className="pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={currentIdx === 0}
                      onClick={() => {
                        const prev = Math.max(0, currentIdx - 1);
                        handleSave(prev);
                        setCurrentIdx(prev);
                      }}
                    >
                      <ArrowLeft className="w-4 h-4" /> Previous
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleSave(currentIdx)} loading={saving}>
                      <Save className="w-4 h-4" /> Save &amp; Resume Later
                    </Button>
                  </div>

                  {statusMsg && <span className="text-xs font-medium text-emerald-700">{statusMsg}</span>}

                  {currentIdx < sections.length - 1 ? (
                    <Button
                      variant="primary"
                      size="md"
                      onClick={() => {
                        const next = currentIdx + 1;
                        handleSave(next);
                        setCurrentIdx(next);
                      }}
                    >
                      Next Section <ArrowRight className="w-4 h-4" />
                    </Button>
                  ) : (
                    <Button variant="primary" size="md" loading={submitting} onClick={handleSubmit}>
                      Complete &amp; Generate Report <CheckCircle2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </>
            ) : (
              <p className="text-sm text-slate-500">Loading questionnaire...</p>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
