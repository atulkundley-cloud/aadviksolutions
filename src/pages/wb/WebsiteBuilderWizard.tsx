import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Globe,
  Monitor,
  Plus,
  Save,
  Smartphone,
  Tablet,
  Trash2,
} from 'lucide-react';
import { useBgiAuth } from '../../context/BgiAuthContext';
import { wbApi } from '../../lib/wbApi';
import {
  DEFAULT_WB_TEMPLATES,
  SAMPLE_WEBSITE_CONTENT,
  WB_COLOR_THEMES,
  WB_FONT_COMBOS,
  WbTemplate,
} from '../../lib/wbTemplates';
import { WebsiteRenderer } from '../../components/wb/WebsiteRenderer';
import { Button } from '../../components/ui/Button';

const STEP_LABELS = ['Business Info', 'Content', 'Design', 'Contact & Social', 'Preview & Publish'];

export const WebsiteBuilderWizard: React.FC = () => {
  const { user } = useBgiAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [step, setStep] = useState(1);
  const [templates, setTemplates] = useState<WbTemplate[]>(DEFAULT_WB_TEMPLATES);
  const [websiteId, setWebsiteId] = useState<string | null>(params.get('id'));
  const [templateId, setTemplateId] = useState(params.get('template') || 'tpl-01');
  const [businessName, setBusinessName] = useState('');
  const [category, setCategory] = useState('Restaurant & Cafe');
  const [subdomain, setSubdomain] = useState('');
  const [subCheck, setSubCheck] = useState<{ available?: boolean; reason?: string; full_domain?: string } | null>(null);

  const [content, setContent] = useState<any>({ ...SAMPLE_WEBSITE_CONTENT });
  const [design, setDesign] = useState<any>({
    primary: '#FF6B00',
    secondary: '#0F172A',
    font: 'modern',
    visibleSections: ['hero', 'about', 'services', 'gallery', 'testimonials', 'faq', 'contact'],
  });
  const [social, setSocial] = useState<any>({ instagram: '', facebook: '', youtube: '', whatsapp: '' });

  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [saveState, setSaveState] = useState('');
  const [publishMsg, setPublishMsg] = useState('');

  useEffect(() => {
    document.title = 'Website Builder — Aadvik Solutions';
    wbApi.getCatalog().then((d) => {
      if (d.templates?.length) {
        setTemplates(d.templates);
        const picked = d.templates.find((t: WbTemplate) => t.id === (params.get('template') || templateId));
        if (picked && !params.get('id')) {
          setTemplateId(picked.id);
          setCategory(picked.category);
          setDesign({ primary: picked.default_primary, secondary: picked.default_secondary, font: picked.default_font, visibleSections: picked.sections });
        }
      }
    }).catch(() => {});

    const editId = params.get('id');
    if (editId && user) {
      wbApi.getWebsite(editId).then((res) => {
        const w = res.website;
        if (!w) return;
        setWebsiteId(w.id);
        setTemplateId(w.template_id);
        setBusinessName(w.business_name);
        setCategory(w.category);
        setSubdomain(w.subdomain || '');
        if (w.draft_content) setContent({ ...SAMPLE_WEBSITE_CONTENT, ...w.draft_content });
        if (w.design) setDesign(w.design);
        if (w.social) setSocial(w.social);
      }).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, user]);

  const activeTemplate = templates.find((t) => t.id === templateId) || templates[0];

  const handleSaveDraft = async () => {
    if (!user) {
      setSaveState('Sign in required to save permanently.');
      return null;
    }
    setSaveState('Saving...');
    try {
      const payload = { template_id: templateId, business_name: businessName || 'Untitled Business', category, subdomain, draft_content: content, design, social };
      if (websiteId) {
        await wbApi.saveWebsite(websiteId, payload);
        setSaveState('Draft saved');
        return websiteId;
      } else {
        const res = await wbApi.createWebsite(payload);
        setWebsiteId(res.website.id);
        setSaveState('Draft created');
        return res.website.id;
      }
    } catch (err: any) {
      setSaveState(err.message || 'Save failed');
      return null;
    }
  };

  const checkSub = async () => {
    if (!subdomain.trim()) return;
    const res = await wbApi.checkSubdomain(subdomain, websiteId || '');
    setSubCheck(res);
  };

  const handlePublish = async () => {
    setPublishMsg('');
    if (!user) {
      navigate('/business-consulting/register');
      return;
    }
    const id = await handleSaveDraft();
    if (!id) return;
    try {
      const res = await wbApi.publishWebsite(id, subdomain || businessName);
      setPublishMsg(`Published! Live preview URL: /site/${res.subdomain} (Target: ${res.full_domain})`);
    } catch (err: any) {
      setPublishMsg(err.message || 'Could not publish yet.');
    }
  };

  const toggleSection = (sec: string) => {
    const cur: string[] = design.visibleSections || [];
    setDesign({
      ...design,
      visibleSections: cur.includes(sec) ? cur.filter((x) => x !== sec) : [...cur, sec],
    });
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] pt-24 pb-16 px-4">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">Step {step} of 5 · {STEP_LABELS[step - 1]}</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-950">Create Your Website</h1>
          </div>
          <div className="flex items-center gap-2">
            {saveState && <span className="text-xs font-semibold text-slate-500">{saveState}</span>}
            <Button variant="outline" size="sm" onClick={handleSaveDraft}>
              <Save className="w-3.5 h-3.5" /> Save Draft
            </Button>
          </div>
        </div>

        {/* Stepper */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {STEP_LABELS.map((lbl, idx) => (
            <button
              key={lbl}
              onClick={() => setStep(idx + 1)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 border ${step === idx + 1 ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200'}`}
            >
              {idx + 1}. {lbl}
            </button>
          ))}
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-5 shadow-sm">
          {/* STEP 1: Business Info */}
          {step === 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Business Name *</label>
                <input value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="e.g. Patel Foods" className="w-full px-3.5 py-2 rounded-lg border border-slate-300" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Template Design</label>
                <select value={templateId} onChange={(e) => { setTemplateId(e.target.value); const t = templates.find(x => x.id === e.target.value); if (t) setCategory(t.category); }} className="w-full px-3.5 py-2 rounded-lg border border-slate-300 bg-white">
                  {templates.map((t) => <option key={t.id} value={t.id}>{t.name} ({t.category})</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Contact Person</label>
                <input value={content.contactPerson} onChange={(e) => setContent({ ...content, contactPerson: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Phone Number</label>
                <input value={content.phone} onChange={(e) => setContent({ ...content, phone: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
                <input value={content.email} onChange={(e) => setContent({ ...content, email: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">City</label>
                <input value={content.city} onChange={(e) => setContent({ ...content, city: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Short Business Description</label>
                <input value={content.shortDescription} onChange={(e) => setContent({ ...content, shortDescription: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">Full Address</label>
                <input value={content.address} onChange={(e) => setContent({ ...content, address: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300" />
              </div>
            </div>
          )}

          {/* STEP 2: Content */}
          {step === 2 && (
            <div className="space-y-5 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Homepage Hero Title</label>
                <input value={content.heroTitle} onChange={(e) => setContent({ ...content, heroTitle: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Homepage Hero Subtitle</label>
                <textarea rows={2} value={content.heroSubtitle} onChange={(e) => setContent({ ...content, heroSubtitle: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">About Section Text</label>
                <textarea rows={3} value={content.fullDescription} onChange={(e) => setContent({ ...content, fullDescription: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300" />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-slate-700">Services List</label>
                  <button type="button" onClick={() => setContent({ ...content, services: [...(content.services || []), { title: 'New Service', description: 'Short description' }] })} className="text-xs font-bold text-[#EA580C] flex items-center gap-1"><Plus className="w-3.5 h-3.5" /> Add Service</button>
                </div>
                {(content.services || []).map((sv: any, idx: number) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 p-3 rounded-lg bg-slate-50 border border-slate-200">
                    <input value={sv.title} onChange={(e) => { const arr = [...content.services]; arr[idx].title = e.target.value; setContent({ ...content, services: arr }); }} className="sm:col-span-4 px-2.5 py-1.5 text-xs rounded border border-slate-300 bg-white" />
                    <input value={sv.description} onChange={(e) => { const arr = [...content.services]; arr[idx].description = e.target.value; setContent({ ...content, services: arr }); }} className="sm:col-span-7 px-2.5 py-1.5 text-xs rounded border border-slate-300 bg-white" />
                    <button type="button" onClick={() => setContent({ ...content, services: content.services.filter((_: any, i: number) => i !== idx) })} className="text-rose-500 flex items-center justify-center"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 3: Design Settings */}
          {step === 3 && (
            <div className="space-y-5 text-sm">
              <div>
                <p className="text-xs font-bold text-slate-700 mb-2">Predefined Color Themes</p>
                <div className="flex flex-wrap gap-2">
                  {WB_COLOR_THEMES.map((th) => (
                    <button key={th.name} type="button" onClick={() => setDesign({ ...design, primary: th.primary, secondary: th.secondary })} className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-semibold flex items-center gap-2 hover:border-slate-400">
                      <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: th.primary }} />
                      {th.name}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Primary Color</label>
                  <input type="color" value={design.primary} onChange={(e) => setDesign({ ...design, primary: e.target.value })} className="h-10 w-full rounded border border-slate-300" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Secondary Color</label>
                  <input type="color" value={design.secondary} onChange={(e) => setDesign({ ...design, secondary: e.target.value })} className="h-10 w-full rounded border border-slate-300" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Font Combination</label>
                  <select value={design.font} onChange={(e) => setDesign({ ...design, font: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-slate-300 bg-white text-xs">
                    {Object.entries(WB_FONT_COMBOS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-700 mb-2">Show / Hide Optional Sections</p>
                <div className="flex flex-wrap gap-2">
                  {['hero', 'stats', 'about', 'services', 'pricing', 'gallery', 'testimonials', 'faq', 'contact'].map((sec) => {
                    const on = (design.visibleSections || []).includes(sec);
                    return (
                      <button key={sec} type="button" onClick={() => toggleSection(sec)} className={`px-3 py-1.5 rounded-full text-xs font-bold capitalize border ${on ? 'bg-orange-50 border-[#FF6B00] text-[#EA580C]' : 'bg-white border-slate-200 text-slate-400'}`}>
                        {sec}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Contact & Social */}
          {step === 4 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div><label className="block text-xs font-semibold text-slate-600 mb-1">WhatsApp Number</label><input value={social.whatsapp || content.whatsapp} onChange={(e) => setSocial({ ...social, whatsapp: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300" /></div>
              <div><label className="block text-xs font-semibold text-slate-600 mb-1">Instagram URL</label><input value={social.instagram} onChange={(e) => setSocial({ ...social, instagram: e.target.value })} placeholder="https://instagram.com/..." className="w-full px-3.5 py-2 rounded-lg border border-slate-300" /></div>
              <div><label className="block text-xs font-semibold text-slate-600 mb-1">Facebook URL</label><input value={social.facebook} onChange={(e) => setSocial({ ...social, facebook: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300" /></div>
              <div><label className="block text-xs font-semibold text-slate-600 mb-1">YouTube URL</label><input value={social.youtube} onChange={(e) => setSocial({ ...social, youtube: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300" /></div>
              <div className="sm:col-span-2"><label className="block text-xs font-semibold text-slate-600 mb-1">Button Text (CTA)</label><input value={content.ctaText} onChange={(e) => setContent({ ...content, ctaText: e.target.value })} className="w-full px-3.5 py-2 rounded-lg border border-slate-300" /></div>
            </div>
          )}

          {/* STEP 5: Live Preview & Subdomain Publish */}
          {step === 5 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex flex-wrap items-center gap-2">
                  <Globe className="w-4 h-4 text-[#FF6B00]" />
                  <input value={subdomain} onChange={(e) => { setSubdomain(e.target.value); setSubCheck(null); }} placeholder="yourbusiness" className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white font-mono" />
                  <span className="text-xs font-mono text-slate-500">.aadvik.solutions</span>
                  <Button size="sm" variant="outline" onClick={checkSub}>Check</Button>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setPreviewDevice('desktop')} className={`p-1.5 rounded border ${previewDevice === 'desktop' ? 'border-[#FF6B00] text-[#FF6B00]' : 'border-slate-200'}`}><Monitor className="w-4 h-4" /></button>
                  <button onClick={() => setPreviewDevice('tablet')} className={`p-1.5 rounded border ${previewDevice === 'tablet' ? 'border-[#FF6B00] text-[#FF6B00]' : 'border-slate-200'}`}><Tablet className="w-4 h-4" /></button>
                  <button onClick={() => setPreviewDevice('mobile')} className={`p-1.5 rounded border ${previewDevice === 'mobile' ? 'border-[#FF6B00] text-[#FF6B00]' : 'border-slate-200'}`}><Smartphone className="w-4 h-4" /></button>
                  <Button size="sm" variant="primary" onClick={handlePublish}><CheckCircle2 className="w-4 h-4" /> Publish Website</Button>
                </div>
              </div>

              {subCheck && (
                <p className={`text-xs font-semibold ${subCheck.available ? 'text-emerald-700' : 'text-rose-600'}`}>
                  {subCheck.available ? `Available: ${subCheck.full_domain}` : subCheck.reason}
                </p>
              )}
              {publishMsg && (
                <div className="p-3 rounded-lg bg-orange-50 border border-orange-200 text-xs font-semibold text-slate-900">
                  {publishMsg}
                </div>
              )}

              <div className="bg-slate-200/70 p-4 rounded-xl flex justify-center overflow-x-auto">
                <div className={`bg-white shadow-xl transition-all overflow-hidden rounded-lg ${previewDevice === 'mobile' ? 'w-[375px]' : previewDevice === 'tablet' ? 'w-[768px]' : 'w-full'}`}>
                  <WebsiteRenderer template={activeTemplate} businessName={businessName || activeTemplate.name} content={content} design={design} social={social} />
                </div>
              </div>
            </div>
          )}

          {/* Wizard Footer */}
          <div className="pt-5 border-t border-slate-100 flex justify-between">
            <Button variant="outline" size="sm" disabled={step === 1} onClick={() => setStep((s) => Math.max(1, s - 1))}>
              <ArrowLeft className="w-4 h-4" /> Back
            </Button>
            {step < 5 && (
              <Button variant="primary" size="md" onClick={() => { handleSaveDraft(); setStep((s) => Math.min(5, s + 1)); }}>
                Next <ArrowRight className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
