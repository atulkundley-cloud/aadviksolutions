import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  Globe,
  Monitor,
  PenLine,
  Plus,
  Save,
  Smartphone,
  BadgeCheck,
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
  getTemplatePresetContent,
} from '../../lib/wbTemplates';
import { WebsiteRenderer } from '../../components/wb/WebsiteRenderer';
import { Button } from '../../components/ui/Button';

const STEP_LABELS = ['Business Info', 'Content', 'Design', 'Contact & Social', 'Publish Live'];

function slugifySubdomain(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
}

export const WebsiteBuilderWizard: React.FC = () => {
  const { user } = useBgiAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const initialTpl =
    DEFAULT_WB_TEMPLATES.find((t) => t.id === (params.get('template') || 'tpl-01')) ||
    DEFAULT_WB_TEMPLATES[0];

  const [step, setStep] = useState(1);
  const [mobilePane, setMobilePane] = useState<'edit' | 'preview'>('edit');
  const [templates, setTemplates] = useState<WbTemplate[]>(DEFAULT_WB_TEMPLATES);
  const [websiteId, setWebsiteId] = useState<string | null>(params.get('id'));
  const [templateId, setTemplateId] = useState(initialTpl.id);
  const [businessName, setBusinessName] = useState('');
  const [category, setCategory] = useState(initialTpl.category);
  const [subdomain, setSubdomain] = useState('');
  const [subdomainEdited, setSubdomainEdited] = useState(false);
  const [subCheck, setSubCheck] = useState<{
    available?: boolean;
    reason?: string;
    full_domain?: string;
  } | null>(null);

  const [content, setContent] = useState<any>(() => getTemplatePresetContent(initialTpl));
  const [design, setDesign] = useState<any>({
    primary: initialTpl.default_primary,
    secondary: initialTpl.default_secondary,
    font: initialTpl.default_font,
    visibleSections: initialTpl.sections,
  });
  const [social, setSocial] = useState<any>({
    instagram: '',
    facebook: '',
    youtube: '',
    whatsapp: '',
  });

  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [saveState, setSaveState] = useState('');
  const [publishMsg, setPublishMsg] = useState('');

  useEffect(() => {
    document.title = 'Website Builder — 7 Days Free | Aadvik Solutions';
    wbApi
      .getCatalog()
      .then((d) => {
        if (d.templates?.length) {
          const presetMap = new Map(DEFAULT_WB_TEMPLATES.map((t) => [t.slug, t]));
          const enriched = d.templates.map((t: WbTemplate) => {
            const p = presetMap.get(t.slug);
            return p ? { ...p, ...t, preview_image: t.preview_image || p.preview_image, hero_title: t.hero_title || p.hero_title, hero_subtitle: t.hero_subtitle || p.hero_subtitle, cta_text: t.cta_text || p.cta_text, sample_services: t.sample_services || p.sample_services, sample_stats: t.sample_stats || p.sample_stats } : t;
          });
          setTemplates(enriched);
          const picked = enriched.find(
            (t: WbTemplate) => t.id === (params.get('template') || templateId)
          );
          if (picked && !params.get('id')) {
            setTemplateId(picked.id);
            setCategory(picked.category);
            setContent(getTemplatePresetContent(picked));
            setDesign({
              primary: picked.default_primary,
              secondary: picked.default_secondary,
              font: picked.default_font,
              visibleSections: picked.sections,
            });
          }
        }
      })
      .catch(() => {});

    const editId = params.get('id');
    if (editId && user) {
      wbApi
        .getWebsite(editId)
        .then((res) => {
          const w = res.website;
          if (!w) return;
          setWebsiteId(w.id);
          setTemplateId(w.template_id);
          setBusinessName(w.business_name);
          setCategory(w.category);
          setSubdomain(w.subdomain || '');
          setSubdomainEdited(Boolean(w.subdomain));
          if (w.draft_content) setContent({ ...SAMPLE_WEBSITE_CONTENT, ...w.draft_content });
          if (w.design) setDesign(w.design);
          if (w.social) setSocial(w.social);
        })
        .catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, user]);

  const activeTemplate = templates.find((t) => t.id === templateId) || templates[0];

  const handleSelectTemplate = (newId: string) => {
    setTemplateId(newId);
    const tpl = templates.find((x) => x.id === newId);
    if (!tpl) return;
    setCategory(tpl.category);
    setDesign({
      primary: tpl.default_primary,
      secondary: tpl.default_secondary,
      font: tpl.default_font,
      visibleSections: tpl.sections,
    });
    setContent((prev: any) => ({
      ...getTemplatePresetContent(tpl),
      contactPerson: prev.contactPerson,
      phone: prev.phone,
      email: prev.email,
      whatsapp: prev.whatsapp,
      address: prev.address,
      city: prev.city,
    }));
  };

  const handleBusinessNameChange = (val: string) => {
    setBusinessName(val);
    if (!subdomainEdited) {
      setSubdomain(slugifySubdomain(val));
      setSubCheck(null);
    }
  };

  const handleSaveDraft = async () => {
    if (!user) {
      setSaveState('Sign in when ready to publish live.');
      return null;
    }
    setSaveState('Saving...');
    try {
      const payload = {
        template_id: templateId,
        business_name: businessName || 'Untitled Business',
        category,
        subdomain: subdomain || slugifySubdomain(businessName || 'my-business'),
        draft_content: content,
        design,
        social,
      };
      if (websiteId) {
        await wbApi.saveWebsite(websiteId, payload);
        setSaveState('Draft saved ✓');
        return websiteId;
      } else {
        const res = await wbApi.createWebsite(payload);
        setWebsiteId(res.website.id);
        setSaveState('Draft created ✓');
        return res.website.id;
      }
    } catch (err: any) {
      setSaveState(err.message || 'Save failed');
      return null;
    }
  };

  const checkSub = async () => {
    const clean = slugifySubdomain(subdomain || businessName);
    if (!clean) return;
    setSubdomain(clean);
    const res = await wbApi.checkSubdomain(clean, websiteId || '');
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
      const res = await wbApi.publishWebsite(id, subdomain || slugifySubdomain(businessName));
      setPublishMsg(
        `Published FREE for 7 days! Live preview: /site/${res.subdomain} (Target: ${res.full_domain}) — ₹499/month after 7 days.`
      );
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
      <div className="max-w-[1440px] mx-auto space-y-5">
        {/* Trial Offer Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-emerald-600 to-emerald-700 text-white px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold shadow-sm">
          <div className="flex items-center gap-2">
            <BadgeCheck className="w-4 h-4 shrink-0" />
            <span>
              <strong>All categories FREE for 7 days!</strong> Build, preview &amp; publish with zero upfront charge. After 7 days: <strong>₹499/month</strong>.
            </span>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-[10.5px] font-bold">
            No Coding Needed
          </span>
        </div>

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#EA580C]">
              Step {step} of 5 · {STEP_LABELS[step - 1]}
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950">
              Create Your Website
            </h1>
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
              onClick={() => {
                setStep(idx + 1);
                setMobilePane('edit');
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 border transition-colors ${
                step === idx + 1
                  ? 'bg-slate-900 text-white border-slate-900'
                  : idx + 1 < step
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
              }`}
            >
              {idx + 1}. {lbl}
            </button>
          ))}
        </div>

        {/* Mobile Edit/Preview Toggle */}
        <div className="flex lg:hidden bg-white border border-slate-200 rounded-xl p-1 gap-1">
          <button
            type="button"
            onClick={() => setMobilePane('edit')}
            className={`flex-1 py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 ${
              mobilePane === 'edit' ? 'bg-slate-900 text-white' : 'text-slate-600'
            }`}
          >
            <PenLine className="w-3.5 h-3.5" /> Edit Details
          </button>
          <button
            type="button"
            onClick={() => setMobilePane('preview')}
            className={`flex-1 py-2 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5 ${
              mobilePane === 'preview' ? 'bg-[#FF6B00] text-white' : 'text-slate-600'
            }`}
          >
            <Eye className="w-3.5 h-3.5" /> Live Preview
          </button>
        </div>

        {/* Split-Screen Editor + Live Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Form Column */}
          <div
            className={`lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5 shadow-sm ${
              mobilePane === 'preview' ? 'hidden lg:block' : 'block'
            }`}
          >
            {/* STEP 1: Business Info */}
            {step === 1 && (
              <div className="space-y-4 text-sm">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Business Name *
                  </label>
                  <input
                    value={businessName}
                    onChange={(e) => handleBusinessNameChange(e.target.value)}
                    placeholder="e.g. Sharma Sweets & Cafe"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:border-[#FF6B00] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Choose Template (Switches design &amp; photos instantly)
                  </label>
                  <select
                    value={templateId}
                    onChange={(e) => handleSelectTemplate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white focus:border-[#FF6B00] focus:outline-none"
                  >
                    {templates.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} — {t.category}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Phone Number
                    </label>
                    <input
                      value={content.phone}
                      onChange={(e) => setContent({ ...content, phone: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">City</label>
                    <input
                      value={content.city}
                      onChange={(e) => setContent({ ...content, city: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
                  <input
                    value={content.email}
                    onChange={(e) => setContent({ ...content, email: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Short Tagline
                  </label>
                  <input
                    value={content.shortDescription}
                    onChange={(e) => setContent({ ...content, shortDescription: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Full Address
                  </label>
                  <input
                    value={content.address}
                    onChange={(e) => setContent({ ...content, address: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>
            )}

            {/* STEP 2: Content */}
            {step === 2 && (
              <div className="space-y-4 text-sm">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Hero Headline
                  </label>
                  <input
                    value={content.heroTitle}
                    onChange={(e) => setContent({ ...content, heroTitle: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Hero Subtitle
                  </label>
                  <textarea
                    rows={2}
                    value={content.heroSubtitle}
                    onChange={(e) => setContent({ ...content, heroSubtitle: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">About Us</label>
                  <textarea
                    rows={3}
                    value={content.fullDescription}
                    onChange={(e) => setContent({ ...content, fullDescription: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-slate-700">Services / Offerings</label>
                    <button
                      type="button"
                      onClick={() =>
                        setContent({
                          ...content,
                          services: [
                            ...(content.services || []),
                            { title: 'New Service', description: 'Short description' },
                          ],
                        })
                      }
                      className="text-xs font-bold text-[#EA580C] flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add
                    </button>
                  </div>
                  {(content.services || []).map((sv: any, idx: number) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2"
                    >
                      <div className="flex gap-2">
                        <input
                          value={sv.title}
                          onChange={(e) => {
                            const arr = [...content.services];
                            arr[idx].title = e.target.value;
                            setContent({ ...content, services: arr });
                          }}
                          className="flex-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 bg-white"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setContent({
                              ...content,
                              services: content.services.filter((_: any, i: number) => i !== idx),
                            })
                          }
                          className="text-rose-500 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <input
                        value={sv.description}
                        onChange={(e) => {
                          const arr = [...content.services];
                          arr[idx].description = e.target.value;
                          setContent({ ...content, services: arr });
                        }}
                        className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 3: Design Settings */}
            {step === 3 && (
              <div className="space-y-5 text-sm">
                <div>
                  <p className="text-xs font-bold text-slate-700 mb-2">One-Click Color Themes</p>
                  <div className="flex flex-wrap gap-2">
                    {WB_COLOR_THEMES.map((th) => (
                      <button
                        key={th.name}
                        type="button"
                        onClick={() =>
                          setDesign({ ...design, primary: th.primary, secondary: th.secondary })
                        }
                        className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-colors ${
                          design.primary === th.primary
                            ? 'border-[#FF6B00] bg-orange-50'
                            : 'border-slate-200 hover:border-slate-400'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full"
                          style={{ backgroundColor: th.primary }}
                        />
                        {th.name}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Brand Color
                    </label>
                    <input
                      type="color"
                      value={design.primary}
                      onChange={(e) => setDesign({ ...design, primary: e.target.value })}
                      className="h-10 w-full rounded-lg border border-slate-300 cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Dark Accent
                    </label>
                    <input
                      type="color"
                      value={design.secondary}
                      onChange={(e) => setDesign({ ...design, secondary: e.target.value })}
                      className="h-10 w-full rounded-lg border border-slate-300 cursor-pointer"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Font Style
                  </label>
                  <select
                    value={design.font}
                    onChange={(e) => setDesign({ ...design, font: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs"
                  >
                    {Object.entries(WB_FONT_COMBOS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-700 mb-2">Show / Hide Sections</p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      'hero',
                      'stats',
                      'about',
                      'services',
                      'pricing',
                      'gallery',
                      'testimonials',
                      'faq',
                      'contact',
                    ].map((sec) => {
                      const on = (design.visibleSections || []).includes(sec);
                      return (
                        <button
                          key={sec}
                          type="button"
                          onClick={() => toggleSection(sec)}
                          className={`px-3 py-1.5 rounded-full text-xs font-bold capitalize border ${
                            on
                              ? 'bg-orange-50 border-[#FF6B00] text-[#EA580C]'
                              : 'bg-white border-slate-200 text-slate-400'
                          }`}
                        >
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
              <div className="space-y-4 text-sm">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    WhatsApp Number (with 91)
                  </label>
                  <input
                    value={social.whatsapp || content.whatsapp}
                    onChange={(e) => setSocial({ ...social, whatsapp: e.target.value })}
                    placeholder="919826100000"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Instagram URL
                  </label>
                  <input
                    value={social.instagram}
                    onChange={(e) => setSocial({ ...social, instagram: e.target.value })}
                    placeholder="https://instagram.com/yourpage"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Facebook URL
                  </label>
                  <input
                    value={social.facebook}
                    onChange={(e) => setSocial({ ...social, facebook: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    YouTube URL
                  </label>
                  <input
                    value={social.youtube}
                    onChange={(e) => setSocial({ ...social, youtube: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Main Button Text (CTA)
                  </label>
                  <input
                    value={content.ctaText}
                    onChange={(e) => setContent({ ...content, ctaText: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>
            )}

            {/* STEP 5: Publish */}
            {step === 5 && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 space-y-1">
                  <p className="font-extrabold">Ready to Go Live — FREE for 7 Days!</p>
                  <p>
                    No upfront payment today. Enjoy your published website free for 7 days, then{' '}
                    <strong>₹499/month</strong> to keep it active.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Your Free Website Link
                  </label>
                  <div className="flex items-center gap-1.5">
                    <div className="flex-1 flex items-center border border-slate-300 rounded-xl overflow-hidden bg-white">
                      <input
                        value={subdomain}
                        onChange={(e) => {
                          setSubdomainEdited(true);
                          setSubdomain(slugifySubdomain(e.target.value));
                          setSubCheck(null);
                        }}
                        placeholder="yourbusiness"
                        className="flex-1 px-3 py-2 text-xs font-mono focus:outline-none"
                      />
                      <span className="px-2.5 py-2 bg-slate-100 text-[11px] font-mono text-slate-500 border-l border-slate-200">
                        .aadvik.solutions
                      </span>
                    </div>
                    <Button size="sm" variant="outline" onClick={checkSub}>
                      Check
                    </Button>
                  </div>
                </div>

                {subCheck && (
                  <p
                    className={`text-xs font-semibold ${
                      subCheck.available ? 'text-emerald-700' : 'text-rose-600'
                    }`}
                  >
                    {subCheck.available
                      ? `✓ Available: ${subCheck.full_domain}`
                      : subCheck.reason}
                  </p>
                )}

                {publishMsg && (
                  <div className="p-3.5 rounded-xl bg-orange-50 border border-orange-200 text-xs font-semibold text-slate-900">
                    {publishMsg}
                  </div>
                )}

                <Button size="lg" variant="primary" className="w-full" onClick={handlePublish}>
                  <CheckCircle2 className="w-4 h-4 mr-1.5" />
                  {user ? 'Publish Free (7-Day Trial)' : 'Create Account & Publish Free'}
                </Button>
              </div>
            )}

            {/* Wizard Footer */}
            <div className="pt-4 border-t border-slate-100 flex justify-between">
              <Button
                variant="outline"
                size="sm"
                disabled={step === 1}
                onClick={() => setStep((s) => Math.max(1, s - 1))}
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </Button>
              {step < 5 && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    handleSaveDraft();
                    setStep((s) => Math.min(5, s + 1));
                  }}
                >
                  Next <ArrowRight className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>

          {/* Right Live Preview Column (Always visible on desktop!) */}
          <div
            className={`lg:col-span-7 lg:sticky lg:top-24 bg-slate-900 rounded-2xl overflow-hidden shadow-xl border border-slate-800 ${
              mobilePane === 'edit' ? 'hidden lg:block' : 'block'
            }`}
          >
            <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                <span className="ml-2 text-[11px] font-mono text-slate-300 truncate flex items-center gap-1">
                  <Globe className="w-3 h-3 text-[#FF6B00] shrink-0" />
                  {subdomain || slugifySubdomain(businessName) || activeTemplate.slug}.aadvik.solutions
                </span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => setPreviewDevice('desktop')}
                  className={`p-1.5 rounded-lg ${
                    previewDevice === 'desktop'
                      ? 'bg-white/15 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  aria-label="Desktop"
                >
                  <Monitor className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setPreviewDevice('tablet')}
                  className={`p-1.5 rounded-lg ${
                    previewDevice === 'tablet'
                      ? 'bg-white/15 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  aria-label="Tablet"
                >
                  <Tablet className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setPreviewDevice('mobile')}
                  className={`p-1.5 rounded-lg ${
                    previewDevice === 'mobile'
                      ? 'bg-white/15 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  aria-label="Mobile"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <div className="bg-slate-200/90 p-3 max-h-[75vh] overflow-y-auto flex justify-center">
              <div
                className={`bg-white shadow-xl transition-all overflow-hidden rounded-lg ${
                  previewDevice === 'mobile'
                    ? 'w-[375px]'
                    : previewDevice === 'tablet'
                    ? 'w-[680px]'
                    : 'w-full'
                }`}
              >
                <WebsiteRenderer
                  template={activeTemplate}
                  businessName={businessName || activeTemplate.name}
                  content={content}
                  design={design}
                  social={social}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
