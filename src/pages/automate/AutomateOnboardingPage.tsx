import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useBgiAuth } from '../../context/BgiAuthContext';
import { automateApi, DEFAULT_AUTOMATE_CATALOG } from '../../lib/automateApi';
import { Button } from '../../components/ui/Button';

const STEPS = [
  'Business Info',
  'Select Industry',
  'Select Services',
  'Connect Meta API',
  'Business Profile',
  'Upload FAQs / KB',
  'Test Automation',
  'Activate Trial',
];

export const AutomateOnboardingPage: React.FC = () => {
  const { user, loading: authLoading } = useBgiAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [step, setStep] = useState(1);
  const [catalog, setCatalog] = useState<any>(DEFAULT_AUTOMATE_CATALOG);
  const [form, setForm] = useState({
    business_name: '',
    phone: '',
    website: '',
    industry: 'Restaurant',
    selected_services: (params.get('services') || 'official-cloud-api,ai-chatbot,lead-generation').split(',').filter(Boolean),
    selected_bundle_slug: params.get('bundle') || 'ai-sales-engine',
    billing_cycle: (params.get('cycle') === 'annual' ? 'annual' : 'monthly') as 'monthly' | 'annual',
    waba_id: '',
    phone_number_id: '',
    display_phone: '',
    description: '',
  });
  const [kbTitle, setKbTitle] = useState('');
  const [kbContent, setKbContent] = useState('');
  const [kbList, setKbList] = useState<any[]>([]);
  const [otpPreview, setOtpPreview] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.title = 'Onboarding Wizard — Aadvik Automate';
    if (!authLoading && !user) {
      navigate('/business-consulting/register');
      return;
    }
    automateApi.getCatalog().then(setCatalog).catch(() => {});
    if (user) {
      automateApi.getDashboard().then((d) => {
        if (d.tenant?.business_name) {
          setForm((f) => ({ ...f, business_name: d.tenant.business_name, phone: d.tenant.phone || f.phone, industry: d.tenant.industry || f.industry }));
        }
        setKbList(d.knowledge_base || []);
      }).catch(() => {});
    }
  }, [user, authLoading, navigate]);

  const saveAndNext = async () => {
    setBusy(true);
    try {
      await automateApi.saveOnboarding({ ...form, onboarding_step: Math.min(8, step + 1) });
      setStep((s) => Math.min(8, s + 1));
    } finally {
      setBusy(false);
    }
  };

  const activate = async () => {
    setBusy(true);
    try {
      await automateApi.saveOnboarding({ ...form, onboarding_step: 8 });
      await automateApi.activateTrial();
      navigate('/aadvik-automate/dashboard');
    } finally {
      setBusy(false);
    }
  };

  if (authLoading || !user) return <div className="min-h-screen pt-32 text-center text-sm text-slate-500">Loading onboarding...</div>;

  return (
    <div className="min-h-screen bg-[#FAFAFA] pt-24 pb-16 px-4">
      <div className="max-w-3xl mx-auto space-y-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">Step {step} of 8 · Guided Setup</p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950">{STEPS[step - 1]}</h1>
          <div className="h-2 bg-slate-200 rounded-full overflow-hidden mt-3">
            <div className="h-full bg-[#FF6B00] transition-all duration-300" style={{ width: `${(step / 8) * 100}%` }} />
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5 shadow-sm">
          {step === 1 && (
            <div className="space-y-4 text-sm">
              <input placeholder="Business Name *" value={form.business_name} onChange={(e) => setForm({ ...form, business_name: e.target.value })} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300" />
              <div className="flex gap-2">
                <input placeholder="Business Mobile Number *" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="flex-1 px-3.5 py-2.5 rounded-lg border border-slate-300" />
                <Button variant="outline" size="sm" onClick={async () => { const r = await automateApi.sendOtp(form.phone || user.email, 'mobile'); setOtpPreview(r.dev_otp_preview); }}>Send OTP</Button>
              </div>
              {otpPreview && <p className="text-xs bg-amber-50 border border-amber-200 text-amber-900 rounded-lg p-2.5">Sandbox OTP Preview: <strong>{otpPreview}</strong></p>}
              <input placeholder="Website (optional)" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300" />
            </div>
          )}

          {step === 2 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {['Restaurant', 'Real Estate', 'Healthcare', 'Education', 'Retail', 'Travel', 'E-commerce', 'Service Provider'].map((ind) => (
                <button key={ind} type="button" onClick={() => setForm({ ...form, industry: ind })} className={`p-3 rounded-xl border text-xs font-bold ${form.industry === ind ? 'border-[#FF6B00] bg-orange-50 text-slate-950' : 'border-slate-200 text-slate-700'}`}>
                  {ind}
                </button>
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-2">
              {catalog.services.map((s: any) => {
                const active = form.selected_services.includes(s.slug);
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setForm({ ...form, selected_services: active ? form.selected_services.filter((x) => x !== s.slug) : [...form.selected_services, s.slug] })}
                    className={`w-full text-left p-3 rounded-xl border text-xs flex justify-between items-center ${active ? 'border-[#FF6B00] bg-orange-50/50 font-bold' : 'border-slate-200'}`}
                  >
                    <span>{s.name}</span>
                    <span>₹{s.monthly_price}/mo</span>
                  </button>
                );
              })}
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4 text-xs">
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-2.5 text-emerald-900">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span><strong>Official Meta Embedded Signup Architecture:</strong> We never ask for or store your personal Meta password. Connect using your business-owned WABA ID and Phone Number ID.</span>
              </div>
              <input placeholder="Meta WABA ID (optional for trial sandbox)" value={form.waba_id} onChange={(e) => setForm({ ...form, waba_id: e.target.value })} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300" />
              <input placeholder="Phone Number ID (optional for trial sandbox)" value={form.phone_number_id} onChange={(e) => setForm({ ...form, phone_number_id: e.target.value })} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300" />
              <input placeholder="WhatsApp Display Number (e.g. +91 98XXXXXXXX)" value={form.display_phone} onChange={(e) => setForm({ ...form, display_phone: e.target.value })} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300" />
              <p className="text-slate-500">Status will remain <strong>pending_meta_credentials</strong> until live Meta API keys are configured in server env.</p>
            </div>
          )}

          {step === 5 && (
            <textarea rows={4} placeholder="Short business description shown to AI & WhatsApp profile..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300" />
          )}

          {step === 6 && (
            <div className="space-y-3 text-sm">
              <input placeholder="FAQ / Product Title (e.g. Business Timings)" value={kbTitle} onChange={(e) => setKbTitle(e.target.value)} className="w-full px-3.5 py-2 rounded-lg border border-slate-300" />
              <textarea rows={2} placeholder="Answer or details..." value={kbContent} onChange={(e) => setKbContent(e.target.value)} className="w-full px-3.5 py-2 rounded-lg border border-slate-300" />
              <Button size="sm" variant="outline" onClick={async () => { if (!kbTitle || !kbContent) return; await automateApi.addKnowledgeBase({ title: kbTitle, content: kbContent, entry_type: 'faq' }); setKbList([{ title: kbTitle, content: kbContent }, ...kbList]); setKbTitle(''); setKbContent(''); }}>Add to Knowledge Base</Button>
              <div className="space-y-1.5 pt-2">
                {kbList.map((k, i) => <div key={i} className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs"><strong>{k.title}:</strong> {k.content}</div>)}
              </div>
            </div>
          )}

          {step === 7 && (
            <div className="p-5 rounded-xl bg-[#EFEAE2] border border-slate-200 text-xs space-y-2">
              <div className="bg-white p-3 rounded-xl max-w-[85%] shadow-xs">
                <strong>Test Trigger:</strong> Hi, what are your timings?
              </div>
              <div className="bg-[#D9FDD3] p-3 rounded-xl max-w-[85%] ml-auto shadow-xs">
                <strong>{form.business_name || 'Your Bot'}:</strong> Thanks for contacting us! {kbList[0]?.content || 'We are open Mon–Sun, 10 AM – 8 PM.'}
              </div>
            </div>
          )}

          {step === 8 && (
            <div className="text-center py-4 space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h2 className="font-display text-2xl font-bold text-slate-950">Ready to Activate Your 7-Day Free Trial</h2>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Includes <strong>7 calendar days or 1,000 eligible messages</strong> (whichever comes first). Warnings at 700 &amp; 900 messages. Zero data loss on expiry.
              </p>
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
            <Button variant="outline" size="sm" disabled={step === 1} onClick={() => setStep((s) => Math.max(1, s - 1))}>
              <ArrowLeft className="w-4 h-4" /> Back
            </Button>
            {step < 8 ? (
              <Button variant="primary" size="md" loading={busy} onClick={saveAndNext}>
                Save &amp; Continue <ArrowRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button variant="primary" size="lg" loading={busy} onClick={activate}>
                Activate Free Trial <CheckCircle2 className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
