import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Eye,
  Globe,
  Monitor,
  Search,
  Smartphone,
  BadgeCheck,
  X,
} from 'lucide-react';
import { wbApi } from '../../lib/wbApi';
import {
  DEFAULT_WB_PLANS,
  DEFAULT_WB_TEMPLATES,
  WB_CATEGORIES,
  WbTemplate,
  getTemplatePresetContent,
} from '../../lib/wbTemplates';
import { WebsiteRenderer } from '../../components/wb/WebsiteRenderer';
import { Button } from '../../components/ui/Button';

const FAQS = [
  {
    q: 'Is it really free for 7 days across ALL categories?',
    a: 'Yes! You can pick any template from any category (Restaurant, Real Estate, Salon, Corporate, Travel, Coaching, Construction, Hotel, Event, or Portfolio), customize everything, and publish free for 7 full days with no upfront charge.',
  },
  {
    q: 'How much does it cost after the 7-day free trial?',
    a: 'Just ₹499 per month to keep your website live 24/7 with all features, unlimited content/design edits, WhatsApp integration, and priority support from Aadvik Solutions.',
  },
  {
    q: 'Do I need any coding or technical skills?',
    a: 'Zero coding required. Choose a design, type your business name and services into simple forms, watch your live website update instantly side-by-side, and click Publish.',
  },
  {
    q: 'Where will my published website live?',
    a: 'Every website gets its own fast link: businessname.aadvik.solutions — mobile-ready, shareable on WhatsApp, Instagram, and Google Business Profile.',
  },
  {
    q: 'Can I edit my website later without breaking the live site?',
    a: 'Yes. Every change saves to a draft first. Your live website stays safe until you preview your updates and click Publish.',
  },
];

export const GetYourWebsitePage: React.FC = () => {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<WbTemplate[]>(DEFAULT_WB_TEMPLATES);
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [previewTpl, setPreviewTpl] = useState<WbTemplate | null>(null);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    document.title = 'Get Your Website — Free 7-Day Trial Website Builder | Aadvik Solutions';
    wbApi
      .getCatalog()
      .then((d) => {
        if (d.templates?.length) {
          // Merge visual presets/images from DEFAULT_WB_TEMPLATES onto any DB rows
          const presetMap = new Map(DEFAULT_WB_TEMPLATES.map((t) => [t.slug, t]));
          const enriched = d.templates.map((t: WbTemplate) => {
            const p = presetMap.get(t.slug);
            return p ? { ...p, ...t, preview_image: t.preview_image || p.preview_image, style_tag: t.style_tag || p.style_tag, hero_title: t.hero_title || p.hero_title, hero_subtitle: t.hero_subtitle || p.hero_subtitle, cta_text: t.cta_text || p.cta_text, sample_services: t.sample_services || p.sample_services, sample_stats: t.sample_stats || p.sample_stats } : t;
          });
          setTemplates(enriched);
        }
      })
      .catch(() => {});
  }, []);

  const filtered = templates.filter((t) => {
    const matchCat = category === 'All' || t.category === category;
    const matchQ =
      !query.trim() ||
      t.name.toLowerCase().includes(query.toLowerCase()) ||
      t.category.toLowerCase().includes(query.toLowerCase()) ||
      (t.style_tag || '').toLowerCase().includes(query.toLowerCase());
    return matchCat && matchQ;
  });

  const startWithTemplate = (tpl: WbTemplate) => {
    navigate(`/get-your-website/builder?template=${encodeURIComponent(tpl.id)}`);
  };

  return (
    <div className="bg-[#FAFAFA] text-slate-900 pt-20">
      {/* HERO */}
      <section className="relative overflow-hidden bg-white border-b border-slate-200">
        <div className="pointer-events-none absolute -top-28 -right-28 w-96 h-96 rounded-full bg-orange-100/70 blur-3xl" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-700">
                <BadgeCheck className="w-3.5 h-3.5" />
                <span>ALL Categories FREE for 7 Days · Then ₹499/month</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-tight text-slate-950 leading-[1.05]">
                Launch Your Website <span className="text-[#FF6B00]">in 5 Minutes.</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                Pick a stunning category template, type your business details with live side-by-side preview, and go live immediately.{' '}
                <strong className="text-slate-900">No coding. No upfront payment.</strong>
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Button to="/get-your-website/builder" variant="primary" size="lg">
                  Start Free (7 Days) <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
                <a
                  href="#templates"
                  className="px-6 py-3.5 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-800 hover:border-[#FF6B00] hover:text-[#EA580C] transition-colors"
                >
                  Browse 12 Templates
                </a>
              </div>

              <div className="flex flex-wrap gap-5 pt-3 text-xs font-semibold text-slate-600">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" /> ₹0 for 7 Days (All Categories)
                </span>
                <span className="flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-[#FF6B00]" /> businessname.aadvik.solutions
                </span>
                <span className="flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-emerald-600" /> Mobile-First &amp; WhatsApp Ready
                </span>
              </div>
            </div>

            {/* Hero Mini Visual Collage */}
            <div className="lg:col-span-5 hidden sm:block">
              <div className="relative bg-slate-900 rounded-3xl p-4 shadow-2xl border border-slate-800">
                <div className="flex items-center gap-1.5 mb-3 px-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                  <span className="ml-2 text-[10px] font-mono text-slate-400">yourbusiness.aadvik.solutions</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {DEFAULT_WB_TEMPLATES.slice(0, 4).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setPreviewMode('desktop');
                        setPreviewTpl(t);
                      }}
                      className="group relative aspect-[4/3] rounded-xl overflow-hidden text-left border border-white/10"
                    >
                      <img
                        src={t.preview_image}
                        alt={t.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent p-2.5 flex flex-col justify-end">
                        <span className="text-[11px] font-bold text-white leading-tight">{t.name}</span>
                        <span className="text-[9.5px] text-orange-300 font-semibold">{t.category}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SIMPLE 4-STEP PROCESS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            ['01', 'Choose Your Design', 'Pick any of our 12 unique, mobile-ready category templates.'],
            ['02', 'Type Your Details', 'Simple guided form — watch your website update live beside you.'],
            ['03', 'Preview on Phone', 'Check desktop, tablet & mobile looks in a single click.'],
            ['04', 'Go Live Free (7 Days)', 'Publish free on your link. Continue for just ₹499/month.'],
          ].map(([n, t, d]) => (
            <div key={n} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-orange-50 text-[#EA580C] font-mono text-xs font-extrabold border border-orange-200">
                {n}
              </span>
              <h2 className="font-bold text-sm text-slate-900 mt-3">{t}</h2>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* TEMPLATE MARKETPLACE */}
      <section id="templates" className="bg-white border-y border-slate-200 py-16 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">
                Template Gallery · All Unlocked Free for 7 Days
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-950 mt-1">
                Pick a Template &amp; Make It Yours
              </h2>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search category or style..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 bg-[#FAFAFA] focus:outline-none focus:border-[#FF6B00]"
              />
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-3 mb-7">
            {WB_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-2 rounded-full text-xs font-semibold shrink-0 border transition-all ${
                  category === cat
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                    : 'bg-[#FAFAFA] text-slate-700 border-slate-200 hover:border-[#FF6B00] hover:text-[#EA580C]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((tpl) => (
              <div
                key={tpl.id}
                className="group border border-slate-200 rounded-2xl overflow-hidden bg-white flex flex-col shadow-sm hover:shadow-xl hover:border-[#FF6B00]/50 transition-all duration-300"
              >
                {/* Browser Frame + Real Category Hero */}
                <div className="bg-slate-100 border-b border-slate-200">
                  <div className="px-3 py-2 flex items-center gap-1.5 bg-slate-900">
                    <span className="w-2 h-2 rounded-full bg-rose-400" />
                    <span className="w-2 h-2 rounded-full bg-amber-400" />
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span className="ml-2 text-[9.5px] font-mono text-slate-300 truncate">
                      {tpl.slug}.aadvik.solutions
                    </span>
                    <span className="ml-auto text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 shrink-0">
                      7 DAYS FREE
                    </span>
                  </div>

                  <div className="relative h-48 overflow-hidden bg-slate-900">
                    <img
                      src={tpl.preview_image}
                      alt={`${tpl.name} — ${tpl.category} website template`}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div
                      className="absolute inset-0 p-5 flex flex-col justify-end"
                      style={{
                        background: `linear-gradient(180deg, rgba(15,23,42,0.12) 0%, ${tpl.default_secondary}E8 100%)`,
                      }}
                    >
                      <span
                        className="inline-block self-start text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full text-white mb-2"
                        style={{ backgroundColor: tpl.default_primary }}
                      >
                        {tpl.style_tag || tpl.layout_variant}
                      </span>
                      <p className="text-xl font-extrabold text-white leading-tight">{tpl.name}</p>
                      <p className="text-[11px] font-semibold text-white/80 mt-0.5">{tpl.category}</p>
                    </div>

                    {/* Quick Preview Overlay Button */}
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewMode('desktop');
                        setPreviewTpl(tpl);
                      }}
                      className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 text-slate-900 text-[11px] font-bold shadow-md opacity-95 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity hover:bg-white"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#FF6B00]" />
                      Live Preview
                    </button>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 flex flex-col flex-1">
                  <p className="text-xs text-slate-600 leading-relaxed flex-1">{tpl.description}</p>

                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
                    <div className="flex items-center gap-1.5">
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-slate-200"
                        style={{ backgroundColor: tpl.default_primary }}
                      />
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-slate-200"
                        style={{ backgroundColor: tpl.default_secondary }}
                      />
                      <span className="text-[10.5px] font-semibold text-slate-500 ml-1 capitalize">
                        {tpl.default_font} font
                      </span>
                    </div>
                    <span className="text-[11px] font-bold text-slate-700">₹499/mo after</span>
                  </div>

                  <div className="flex gap-2 mt-4">
                    <Button size="sm" variant="primary" className="flex-1" onClick={() => startWithTemplate(tpl)}>
                      Start Free (7 Days)
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setPreviewMode('desktop');
                        setPreviewTpl(tpl);
                      }}
                    >
                      Preview
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SIMPLE UNIVERSAL PRICING */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="text-xs font-bold uppercase tracking-widest text-[#EA580C]">
            Simple, Transparent Pricing
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-950 mt-1">
            Free for 7 Days. Then ₹499/Month.
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            No confusing tiers. Every single business category and premium template is included from day one.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {DEFAULT_WB_PLANS.map((p) => (
            <div
              key={p.id}
              className={`rounded-3xl p-7 border flex flex-col ${
                p.is_popular
                  ? 'border-[#FF6B00] bg-white shadow-xl ring-2 ring-[#FF6B00]/15'
                  : 'border-emerald-200 bg-emerald-50/40 shadow-sm'
              }`}
            >
              <div className="flex justify-between items-center gap-2">
                <h3 className="text-xl font-extrabold text-slate-900">{p.name}</h3>
                {p.is_popular ? (
                  <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase bg-[#FF6B00] text-white">
                    After Trial
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase bg-emerald-600 text-white">
                    Start Here
                  </span>
                )}
              </div>

              <p className="font-display text-4xl font-extrabold text-slate-950 mt-4">
                ₹{Number(p.price).toLocaleString('en-IN')}
                <span className="text-xs font-semibold text-slate-500 ml-1">/ {p.billing_label}</span>
              </p>

              <ul className="space-y-2.5 mt-6 text-sm text-slate-700 flex-1">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 mt-0.5 ${p.is_popular ? 'text-[#FF6B00]' : 'text-emerald-600'}`}
                    />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <Button
                to="/get-your-website/builder"
                variant={p.is_popular ? 'primary' : 'outline'}
                size="lg"
                className="w-full mt-7"
              >
                {p.price === 0 ? 'Start 7-Day Free Trial' : 'Create Website & Try Free'}
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <h2 className="font-display text-3xl font-bold text-slate-950 text-center mb-8">
          Frequently Asked Questions
        </h2>
        <div className="divide-y divide-slate-200 border border-slate-200 rounded-2xl bg-white overflow-hidden shadow-sm">
          {FAQS.map((f, i) => (
            <div key={f.q}>
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full flex justify-between items-center px-6 py-4 text-left hover:bg-slate-50"
              >
                <span className="font-semibold text-sm text-slate-900">{f.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-500 transition-transform shrink-0 ml-3 ${
                    openFaq === i ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openFaq === i && <div className="px-6 pb-4 text-sm text-slate-600 leading-relaxed">{f.a}</div>}
            </div>
          ))}
        </div>
      </section>

      {/* Live Preview Modal */}
      {previewTpl && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
          <div className="bg-white rounded-2xl w-full max-w-6xl h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-slate-900">
                  {previewTpl.name}{' '}
                  <span className="text-xs font-normal text-slate-500">· {previewTpl.category}</span>
                </p>
                <p className="text-[11px] font-semibold text-emerald-700">
                  Free for 7 days · Then ₹499/month
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPreviewMode('desktop')}
                  className={`p-1.5 rounded-lg border ${
                    previewMode === 'desktop'
                      ? 'border-[#FF6B00] text-[#FF6B00] bg-orange-50'
                      : 'border-slate-200 text-slate-500'
                  }`}
                  aria-label="Desktop preview"
                >
                  <Monitor className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setPreviewMode('mobile')}
                  className={`p-1.5 rounded-lg border ${
                    previewMode === 'mobile'
                      ? 'border-[#FF6B00] text-[#FF6B00] bg-orange-50'
                      : 'border-slate-200 text-slate-500'
                  }`}
                  aria-label="Mobile preview"
                >
                  <Smartphone className="w-4 h-4" />
                </button>
                <Button size="sm" variant="primary" onClick={() => startWithTemplate(previewTpl)}>
                  Use Free (7 Days)
                </Button>
                <button
                  onClick={() => setPreviewTpl(null)}
                  className="p-1.5 text-slate-400 hover:text-slate-700"
                  aria-label="Close preview"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto bg-slate-100 p-4 flex justify-center">
              <div
                className={`bg-white shadow-xl overflow-hidden transition-all ${
                  previewMode === 'mobile' ? 'w-[375px] rounded-2xl border border-slate-300' : 'w-full rounded-xl'
                }`}
              >
                <WebsiteRenderer
                  template={previewTpl}
                  businessName={previewTpl.name}
                  content={getTemplatePresetContent(previewTpl)}
                  design={{
                    primary: previewTpl.default_primary,
                    secondary: previewTpl.default_secondary,
                    font: previewTpl.default_font,
                    visibleSections: previewTpl.sections,
                  }}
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
