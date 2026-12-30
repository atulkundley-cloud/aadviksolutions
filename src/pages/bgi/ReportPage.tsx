import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Download, ArrowLeft, CheckCircle2, AlertTriangle, TrendingUp,
  Layers, ShieldAlert, ArrowRight, CheckSquare
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';
import { bgiApi } from '../../lib/bgiApi';
import { exportBusinessHealthPdf } from '../../lib/pdfReport';
import { Button } from '../../components/ui/Button';

export const ReportPage: React.FC = () => {
  const { id } = useParams();
  const [report, setReport] = useState<any | null>(null);
  const [allReports, setAllReports] = useState<any[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Business Health Report — Aadvik Solutions';
    if (!id) return;
    bgiApi.getReport(id)
      .then((res) => {
        setReport(res.report);
        bgiApi.getReports(res.report.user_id).then((hist) => setAllReports(hist.reports || [])).catch(() => {});
      })
      .catch((err) => setError(err.message || 'Unable to load report.'));
  }, [id]);

  if (error) {
    return (
      <div className="min-h-screen pt-32 px-4 text-center">
        <p className="text-red-600 font-semibold">{error}</p>
        <Button to="/dashboard" variant="outline" className="mt-4">Back to Dashboard</Button>
      </div>
    );
  }
  if (!report) {
    return <div className="min-h-screen pt-32 text-center text-sm text-slate-500">Generating Business Health Report...</div>;
  }

  const prevReport = allReports.find((r) => r.id !== report.id && new Date(r.created_at) < new Date(report.created_at));
  const delta = prevReport ? report.overall_score - prevReport.overall_score : null;
  const chartData = (report.section_scores || []).map((s: any) => ({
    name: s.title.replace(' and ', ' & ').split(' ').slice(0, 2).join(' '),
    full: s.title,
    score: s.score,
    prev: prevReport?.section_scores?.find((p: any) => p.slug === s.slug)?.score,
  }));

  return (
    <div className="min-h-screen bg-[#FAFAFA] pt-28 pb-20 px-4">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link to="/dashboard" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#FF6B00] mb-2">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
            </Link>
            <h1 className="font-display text-3xl font-bold text-slate-950">
              {report.business_profile?.business_name || 'Business Health Report'}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              {report.category_name} · Ruleset {report.scoring_version} · Completed {new Date(report.completed_at || report.created_at).toLocaleDateString('en-IN')}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => exportBusinessHealthPdf(report)}>
              <Download className="w-4 h-4" /> Download PDF Report
            </Button>
            <Button to="/business-consulting/assessment" variant="primary" size="sm">
              Reassess Later
            </Button>
          </div>
        </div>

        {/* Disclaimer Banner */}
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3 text-xs text-amber-900">
          <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>{report.disclaimer}</span>
        </div>

        {/* Short Business Growth Review (Instant FREE summary after submitting questions) */}
        <div className="bg-white border-2 border-[#FF6B00]/30 rounded-2xl p-6 sm:p-7 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#EA580C]">
                Instant Short Growth Review
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-950 mt-0.5">
                Current Situation &amp; Immediate Suggestions
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-xs font-bold text-[#EA580C] w-fit">
              Score: {report.overall_score}/100 · {report.band_label}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Current Situation
              </div>
              <p className="text-slate-700 leading-relaxed">
                Your business currently scores <strong>{report.overall_score}/100 ({report.band_label})</strong> across core growth areas.
                {report.strengths?.[0] && (
                  <> Your strongest area is <strong>{report.strengths[0].dimension} ({report.strengths[0].score}/100)</strong>.</>
                )}
                {report.weaknesses?.[0] && (
                  <> Your top bottleneck holding back faster growth is <strong>{report.weaknesses[0].dimension} ({report.weaknesses[0].score}/100)</strong>.</>
                )}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                Top 3 Quick Suggestions
              </div>
              <ul className="space-y-1.5 text-slate-700">
                {(report.weaknesses || []).slice(0, 3).map((w: any, i: number) => (
                  <li key={w.dimension} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      <strong>Priority {i + 1} ({w.dimension}):</strong> Standardize this area first to lift conversions and save daily time.
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* ₹499 Full Strategy PDF on Email Upgrade Banner */}
          {!report.detailed_unlocked && (
            <div className="p-5 rounded-xl bg-slate-950 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs font-bold uppercase tracking-wider text-orange-400">
                  Get Full Detailed Strategy Report (PDF via Email)
                </div>
                <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
                  Unlock the complete <strong>30/60/90-day growth strategy, department action plan, and tailored recommendations</strong> delivered as a detailed PDF directly to{' '}
                  <strong className="text-white">{report.business_profile?.email || 'your email'}</strong>.
                </p>
              </div>
              <Button
                to="/business-consulting/checkout?plan=business-insight"
                variant="primary"
                size="md"
                className="shrink-0"
              >
                <span>Pay ₹499 &amp; Get Full PDF</span>
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </div>
          )}
        </div>

        {/* Score Overview + Radar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider font-bold text-slate-400">Overall Health Score</p>
              <div className="flex items-baseline gap-2 mt-3">
                <span className="font-display text-6xl font-bold text-slate-950">{report.overall_score}</span>
                <span className="text-xl font-semibold text-slate-400">/ 100</span>
              </div>
              <span className="inline-block mt-3 px-3 py-1 rounded-full bg-orange-50 text-[#EA580C] border border-orange-200 text-xs font-bold">
                {report.band_label}
              </span>
              {delta !== null && (
                <div className={`mt-4 flex items-center gap-1.5 text-xs font-bold ${delta >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                  <TrendingUp className="w-4 h-4" />
                  <span>{delta >= 0 ? `+${delta}` : delta} pts vs previous assessment ({prevReport.overall_score}/100)</span>
                </div>
              )}
            </div>

            <div className="pt-6 mt-6 border-t border-slate-100 text-xs text-slate-500">
              {report.detailed_unlocked ? (
                <span className="text-emerald-700 font-semibold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Full Diagnostic &amp; Recommendations Unlocked
                </span>
              ) : (
                <div className="space-y-2">
                  <p>Upgrade to <strong>Business Insight (₹499)</strong> to unlock every rule-based recommendation and guided action step.</p>
                  <Button to="/business-consulting/checkout?plan=business-insight" size="sm" variant="primary" className="w-full">
                    Unlock Full Report (₹499)
                  </Button>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6">
            <h2 className="text-sm font-bold text-slate-900 mb-4">10-Dimension Maturity Radar</h2>
            <div className="h-[290px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={chartData}>
                  <PolarGrid stroke="#E2E8F0" />
                  <PolarAngleAxis dataKey="name" tick={{ fontSize: 11, fill: '#475569' }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10, fill: '#94A3B8' }} />
                  {prevReport && (
                    <Radar name="Previous" dataKey="prev" stroke="#94A3B8" fill="#94A3B8" fillOpacity={0.15} />
                  )}
                  <Radar name="Current" dataKey="score" stroke="#FF6B00" fill="#FF6B00" fillOpacity={0.28} />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Bar Breakdown */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Section-Wise Scores</h2>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ left: 20, right: 20 }}>
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="full" width={175} tick={{ fontSize: 11, fill: '#334155' }} />
                <Tooltip />
                <Bar dataKey="score" radius={[0, 6, 6, 0]}>
                  {chartData.map((entry: any) => (
                    <Cell key={entry.full} fill={entry.score >= 75 ? '#10B981' : entry.score >= 50 ? '#F59E0B' : '#FF6B00'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Strengths & Weaknesses */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-4">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" /> Business Strengths
            </h2>
            <div className="space-y-3">
              {(report.strengths || []).map((s: any) => (
                <div key={s.dimension} className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-100">
                  <div className="flex justify-between text-sm font-bold text-emerald-950">
                    <span>{s.dimension}</span>
                    <span>{s.score}/100</span>
                  </div>
                  <p className="text-xs text-emerald-800 mt-1">{s.note}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5 text-[#FF6B00]" /> Weaknesses &amp; Operational Gaps
            </h2>
            <div className="space-y-3">
              {(report.weaknesses || []).map((w: any) => (
                <div key={w.dimension} className="p-3.5 rounded-xl bg-orange-50/60 border border-orange-100">
                  <div className="flex justify-between text-sm font-bold text-slate-900">
                    <span>{w.dimension}</span>
                    <span className="text-[#EA580C]">{w.score}/100</span>
                  </div>
                  <p className="text-xs text-slate-700 mt-1">{w.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Traceable Recommendations */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <CheckSquare className="w-5 h-5 text-[#FF6B00]" /> Traceable Recommendations &amp; 30/60/90-Day Plan
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Each recommendation links directly to your self-reported answers and approved business rules.</p>
            </div>
            <Link to="/dashboard?tab=roadmap" className="text-xs font-semibold text-[#EA580C] hover:underline flex items-center gap-1">
              Track in Roadmap <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-4">
            {(report.recommendations || []).map((rec: any) => (
              <div key={rec.id} className="border border-slate-200 rounded-xl p-5 bg-[#FAFAFA]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      rec.priority === 'high' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {rec.priority} priority
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-200/70 text-slate-700 text-[10px] font-bold">
                      {rec.timeline_phase === '30_days' ? '30 Days' : rec.timeline_phase === '60_days' ? '60 Days' : '90 Days'}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-orange-50 text-[#EA580C] text-[10px] font-bold uppercase">
                      {rec.recommendation_type}
                    </span>
                  </div>
                  {rec.recommended_product_slug && (
                    <Link
                      to={`/business-consulting/products?product=${encodeURIComponent(rec.recommended_product_slug)}`}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#EA580C] hover:underline"
                    >
                      <Layers className="w-3.5 h-3.5" /> View Solution
                    </Link>
                  )}
                </div>
                <h3 className="font-bold text-slate-900 mt-2.5">{rec.title}</h3>
                <p className="text-xs text-slate-600 mt-1">{rec.rationale}</p>
                <p className="text-xs font-semibold text-slate-800 mt-2">Action: {rec.action_step}</p>
                {rec.evidence?.section && (
                  <p className="text-[11px] text-slate-500 mt-2.5 pt-2.5 border-t border-slate-200">
                    Rule trace: <strong>{rec.evidence.section}</strong> scored <strong>{rec.evidence.section_score}</strong> (threshold {rec.evidence.threshold})
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
