import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Globe,
  Monitor,
  Search,
  Smartphone,
  X,
} from 'lucide-react';
import { wbApi } from '../../lib/wbApi';
import {
  DEFAULT_WB_PLANS,
  DEFAULT_WB_TEMPLATES,
  SAMPLE_WEBSITE_CONTENT,
  WB_CATEGORIES,
  WbTemplate,
} from '../../lib/wbTemplates';
import { WebsiteRenderer } from '../../components/wb/WebsiteRenderer';
import { Button } from '../../components/ui/Button';

const FAQS = [
  { q: 'Do I need any coding or technical skills?', a: 'None at all. Pick a professionally designed template, fill in simple forms with your business details, preview on mobile & desktop, and publish.' },
  { q: 'Where will my published website live?', a: 'Your website gets a unique subdomain: businessname.aadvik.solutions. Wildcard DNS & SSL configuration steps are documented for live deployment.' },
  { q: 'Can I edit my website later without breaking the live site?', a: 'Yes. Edits are saved to a draft first. Your live published version stays intact until you preview and click Publish Updates.' },
  { q: 'Can I change colors, fonts, and sections?', a: 'Yes. Choose from curated color themes, font pairings, custom brand colors, button text, and show or hide optional sections safely.' },
];

export const GetYourWebsitePage: React.FC = () => {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<WbTemplate[]>(DEFAULT_WB_TEMPLATES);
  const [plans, setPlans] = useState<any[]>(DEFAULT_WB_PLANS);
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [previewTpl, setPreviewTpl] = useState<WbTemplate | null>(null);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    document.title = 'Get Your Website — Aadvik Solutions';
    wbApi.getCatalog().then((d) => {
      if (d.templates?.length) setTemplates(d.templates);
      if (d.plans?.length) setPlans(d.plans);
    }).catch(() => {});
  }, []);

  const filtered = templates.filter((t) => {
    const matchCat = category === 'All' || t.category === category;
    const matchQ = !query.trim() || t.name.toLowerCase().includes(query.toLowerCase()) || t.category.toLowerCase().includes(query.toLowerCase());
    return matchCat && matchQ;
  });

  const startWithTemplate = (tpl: WbTemplate) => {
    navigate(`/get-your-website/builder?template=${encodeURIComponent(tpl.id)}`);
  };

  return (
    <div className="bg-[#FAFAFA] text-slate-900 pt-20">
      {/* HERO */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-22">
          <div className="max-w-3xl space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 border border-orange-200 text-xs font-bold text-[#EA580C]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B00]" />
              <span>Aadvik Website Builder</span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight text-slate-950 leading-[1.08]">
              Your Business Deserves <span className="text-[#FF6B00]">a Website.</span>
            </h1>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl">
              Create your professional business website in minutes. No coding. No technical knowledge. Just choose a design, add your details and go live.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Button to="/get-your-website/builder" variant="primary" size="lg">
                Create Your Website <ArrowRight className="w-4 h-4" />
              </Button>
              <a href="#templates" className="px-6 py-3.5 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:border-[#FF6B00] hover:text-[#EA580C] transition-colors">
                Explore Templates
              </a>
            </div>
            <div className="flex flex-wrap gap-6 pt-3 text-xs font-medium text-slate-500">
              <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-600" /> 12 Industry Designs</span>
              <span className="flex items-center gap-1.5"><Globe className="w-4 h-4 text-[#FF6B00]" /> businessname.aadvik.solutions</span>
              <span className="flex items-center gap-1.5"><Smartphone className="w-4 h-4 text-emerald-600" /> Mobile Responsive</span>
            </div>
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            ['01', 'Pick a Template', 'Select from 12 distinct industry layouts.'],
            ['02', 'Add Business Details', 'Fill simple forms — no drag-and-drop hassle.'],
            ['03', 'Preview Live', 'Check desktop, tablet & mobile views instantly.'],
            ['04', 'Publish Online', 'Launch on your own subdomain in seconds.'],
          ].map(([n, t, d]) => (
            <div key={n} className="border-t-2 border-[#FF6B00] pt-4">
              <span className="font-mono text-xs font-bold text-[#EA580C]">{n}</span>
              <h2 className="font-bold text-base text-slate-900 mt-1.5">{t}</h2>
              <p className="text-xs text-slate-600 mt-1">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* TEMPLATE MARKETPLACE */}
      <section id="templates" className="bg-white border-y border-slate-200 py-16 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">Template Marketplace</p>
              <h2 className="font-display text-3xl font-bold text-slate-950 mt-1">12 Distinct Industry Templates</h2>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search templates..." className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 bg-[#FAFAFA]" />
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-3 mb-6">
            {WB_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 border transition-colors ${
                  category === cat ? 'bg-slate-900 text-white border-slate-900' : 'bg-[#FAFAFA] text-slate-700 border-slate-200 hover:border-slate-400'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((tpl) => (
              <div key={tpl.id} className="border border-slate-200 rounded-2xl overflow-hidden bg-[#FAFAFA] flex flex-col">
                {/* Mini Visual Layout Preview */}
                <div
                  className="h-40 p-4 flex flex-col justify-between border-b border-slate-200"
                  style={{
                    backgroundColor: ['luxury-dark', 'industrial-bold', 'bold-typographic', 'minimal-mono'].includes(tpl.layout_variant)
                      ? tpl.default_secondary
                      : '#FFFFFF',
                  }}
                >
                  <div className="flex justify-between items-center">
                    <span className="w-16 h-2 rounded-full opacity-70" style={{ backgroundColor: tpl.default_primary }} />
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-black/10 text-slate-500 bg-white/80">v{tpl.version}</span>
                  </div>
                  <div className={['editorial-warm', 'boutique-soft', 'magazine-showcase', 'luxury-dark'].includes(tpl.layout_variant) ? 'text-center' : ''}>
                    <p className={`text-lg font-bold ${['luxury-dark', 'industrial-bold', 'bold-typographic', 'minimal-mono'].includes(tpl.layout_variant) ? 'text-white' : 'text-slate-900'}`}>
                      {tpl.name}
                    </p>
                    <p className="text-[11px] font-semibold mt-0.5" style={{ color: tpl.default_primary }}>{tpl.category}</p>
                  </div>
                  <div className="flex gap-1.5">
                    <span className="w-3 h-3 rounded-full border border-white" style={{ backgroundColor: tpl.default_primary }} />
                    <span className="w-3 h-3 rounded-full border border-white" style={{ backgroundColor: tpl.default_secondary }} />
                    <span className="text-[10px] text-slate-400 ml-auto">{tpl.layout_variant}</span>
                  </div>
                </div>

                <div className="p-5 flex flex-col flex-1">
                  <p className="text-xs text-slate-600 leading-relaxed flex-1">{tpl.description}</p>
                  <div className="flex gap-2 mt-4">
                    <Button size="sm" variant="primary" className="flex-1" onClick={() => startWithTemplate(tpl)}>Use Template</Button>
                    <Button size="sm" variant="outline" onClick={() => { setPreviewMode('desktop'); setPreviewTpl(tpl); }}>Preview</Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-xl mx-auto mb-10">
          <p className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">Pricing Plans</p>
          <h2 className="font-display text-3xl font-bold text-slate-950 mt-1">Simple Annual Plans</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((p) => (
            <div key={p.id} className={`rounded-2xl p-6 border flex flex-col ${p.is_popular ? 'border-[#FF6B00] bg-white shadow-md ring-1 ring-[#FF6B00]/20' : 'border-slate-200 bg-white'}`}>
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold text-slate-900">{p.name}</h3>
                {p.is_popular ? <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FF6B00] text-white">Popular</span> : null}
              </div>
              <p className="font-display text-3xl font-bold text-slate-950 mt-3">
                ₹{Number(p.price).toLocaleString('en-IN')}<span className="text-xs font-normal text-slate-500"> / {p.billing_label}</span>
              </p>
              <ul className="space-y-2 mt-5 text-xs text-slate-700 flex-1">
                {(p.features || []).map((f: string) => (
                  <li key={f} className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-[#FF6B00] shrink-0 mt-0.5" /><span>{f}</span></li>
                ))}
              </ul>
              <Button to="/get-your-website/builder" variant={p.is_popular ? 'primary' : 'outline'} size="sm" className="w-full mt-6">
                Get Started
              </Button>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <h2 className="font-display text-3xl font-bold text-slate-950 text-center mb-8">Frequently Asked Questions</h2>
        <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white overflow-hidden">
          {FAQS.map((f, i) => (
            <div key={f.q}>
              <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full flex justify-between items-center px-6 py-4 text-left hover:bg-slate-50">
                <span className="font-semibold text-sm text-slate-900">{f.q}</span>
                <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === i && <div className="px-6 pb-4 text-sm text-slate-600">{f.a}</div>}
            </div>
          ))}
        </div>
      </section>

      {/* Live Preview Modal */}
      {previewTpl && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-6xl h-[88vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-3 border-b border-slate-200 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-slate-900">{previewTpl.name} <span className="text-xs font-normal text-slate-500">· {previewTpl.category}</span></p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setPreviewMode('desktop')} className={`p-1.5 rounded-lg border ${previewMode === 'desktop' ? 'border-[#FF6B00] text-[#FF6B00]' : 'border-slate-200 text-slate-500'}`}><Monitor className="w-4 h-4" /></button>
                <button onClick={() => setPreviewMode('mobile')} className={`p-1.5 rounded-lg border ${previewMode === 'mobile' ? 'border-[#FF6B00] text-[#FF6B00]' : 'border-slate-200 text-slate-500'}`}><Smartphone className="w-4 h-4" /></button>
                <Button size="sm" variant="primary" onClick={() => startWithTemplate(previewTpl)}>Use This Template</Button>
                <button onClick={() => setPreviewTpl(null)} className="p-1.5 text-slate-400 hover:text-slate-700"><X className="w-5 h-5" /></button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto bg-slate-100 p-4 flex justify-center">
              <div className={`bg-white shadow-lg overflow-hidden transition-all ${previewMode === 'mobile' ? 'w-[375px] rounded-2xl border border-slate-300' : 'w-full'}`}>
                <WebsiteRenderer
                  template={previewTpl}
                  businessName={previewTpl.name}
                  content={SAMPLE_WEBSITE_CONTENT}
                  design={{ primary: previewTpl.default_primary, secondary: previewTpl.default_secondary, font: previewTpl.default_font, visibleSections: previewTpl.sections }}
                  social={{}}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
