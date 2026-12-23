import React from 'react';
import { Phone, Mail, MapPin, MessageSquare, Instagram, Facebook, Youtube } from 'lucide-react';
import { SAMPLE_WEBSITE_CONTENT, WB_FONT_COMBOS, WbTemplate } from '../../lib/wbTemplates';

interface Props {
  template: WbTemplate;
  businessName: string;
  content: any;
  design: any;
  social: any;
}

/**
 * Dynamic Multi-Tenant Template Rendering Engine.
 * Strictly renders structured data (NO arbitrary HTML/JS execution).
 * Switches layout architecture cleanly per `template.layout_variant`.
 */
export const WebsiteRenderer: React.FC<Props> = ({ template, businessName, content, design, social }) => {
  const c = { ...SAMPLE_WEBSITE_CONTENT, ...(content || {}) };
  const primary = design?.primary || template?.default_primary || '#FF6B00';
  const secondary = design?.secondary || template?.default_secondary || '#0F172A';
  const fontKey = (design?.font || template?.default_font || 'modern') as keyof typeof WB_FONT_COMBOS;
  const font = WB_FONT_COMBOS[fontKey] || WB_FONT_COMBOS.modern;
  const visible: string[] = design?.visibleSections || template?.sections || ['hero', 'about', 'services', 'contact'];
  const show = (sec: string) => visible.includes(sec);

  const variant = template?.layout_variant || 'corporate-ledger';
  const isDarkHero = ['luxury-dark', 'industrial-bold', 'bold-typographic', 'minimal-mono'].includes(variant);
  const isCenteredHero = ['editorial-warm', 'boutique-soft', 'magazine-showcase', 'luxury-dark'].includes(variant);
  const isSplitHero = ['split-minimal', 'architectural-grid', 'academic-clean'].includes(variant);

  const waHref = social?.whatsapp || c.whatsapp
    ? `https://wa.me/${String(social?.whatsapp || c.whatsapp).replace(/\D/g, '')}`
    : '#contact';

  return (
    <div className={`w-full bg-white text-slate-900 ${font.body} overflow-hidden`}>
      {/* Header */}
      <header
        className="px-6 py-4 flex items-center justify-between border-b"
        style={{
          backgroundColor: isDarkHero ? secondary : '#FFFFFF',
          color: isDarkHero ? '#FFFFFF' : '#0F172A',
          borderColor: isDarkHero ? 'rgba(255,255,255,0.1)' : '#E2E8F0',
        }}
      >
        <div className="flex items-center gap-2.5">
          {c.logoUrl ? (
            <img src={c.logoUrl} alt={businessName} className="h-8 w-8 object-contain rounded" />
          ) : (
            <span className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold" style={{ backgroundColor: primary }}>
              {(businessName || 'B').slice(0, 1).toUpperCase()}
            </span>
          )}
          <span className={`text-base font-bold ${font.heading}`}>{businessName || 'Your Business'}</span>
        </div>
        <nav className="hidden sm:flex items-center gap-5 text-xs font-semibold opacity-80">
          {show('about') && <a href="#about">About</a>}
          {show('services') && <a href="#services">Services</a>}
          {show('gallery') && <a href="#gallery">Gallery</a>}
          <a href="#contact" className="px-3.5 py-1.5 rounded-lg text-white opacity-100" style={{ backgroundColor: primary }}>
            {c.ctaText || 'Contact Us'}
          </a>
        </nav>
      </header>

      {/* Hero (Distinct layout per variant!) */}
      {show('hero') && (
        <section
          className={`px-6 sm:px-12 py-16 sm:py-22 ${isCenteredHero ? 'text-center' : ''}`}
          style={{
            backgroundColor: isDarkHero ? secondary : variant === 'editorial-warm' ? '#FFFBEB' : variant === 'boutique-soft' ? '#FDF2F8' : variant === 'panoramic-journal' ? '#F0F9FF' : '#FAFAFA',
            color: isDarkHero ? '#FFFFFF' : '#0F172A',
          }}
        >
          <div className={`max-w-5xl mx-auto ${isSplitHero ? 'grid grid-cols-1 md:grid-cols-2 gap-8 items-center text-left' : ''}`}>
            <div className={isCenteredHero ? 'max-w-2xl mx-auto space-y-5' : 'space-y-5'}>
              <span className="inline-block text-[11px] font-bold uppercase tracking-widest px-3 py-1 rounded-full" style={{ backgroundColor: `${primary}18`, color: isDarkHero ? '#FFFFFF' : primary }}>
                {template?.category}
              </span>
              <h1 className={`text-3xl sm:text-5xl font-bold leading-[1.1] ${font.heading}`}>
                {c.heroTitle || businessName}
              </h1>
              <p className={`text-sm sm:text-base leading-relaxed ${isDarkHero ? 'text-slate-300' : 'text-slate-600'}`}>
                {c.heroSubtitle}
              </p>
              <div className={`flex flex-wrap gap-3 pt-2 ${isCenteredHero ? 'justify-center' : ''}`}>
                <a href={waHref} className="px-6 py-3 rounded-lg text-xs sm:text-sm font-bold text-white shadow-sm" style={{ backgroundColor: primary }}>
                  {c.ctaText || 'Get Started'}
                </a>
                <a href="#services" className="px-6 py-3 rounded-lg text-xs sm:text-sm font-semibold border" style={{ borderColor: isDarkHero ? 'rgba(255,255,255,0.25)' : '#CBD5E1' }}>
                  Explore Offerings
                </a>
              </div>
            </div>

            {isSplitHero && (
              <div className="rounded-2xl overflow-hidden aspect-[4/3] border border-slate-200/60 shadow-sm">
                <img src={c.gallery?.[0] || SAMPLE_WEBSITE_CONTENT.gallery[0]} alt={businessName} className="w-full h-full object-cover" />
              </div>
            )}
          </div>
        </section>
      )}

      {/* Stats */}
      {show('stats') && Array.isArray(c.stats) && c.stats.length > 0 && (
        <section className="border-y border-slate-200 py-8 px-6 bg-white">
          <div className="max-w-5xl mx-auto grid grid-cols-3 gap-4 text-center">
            {c.stats.map((st: any, i: number) => (
              <div key={i}>
                <p className={`text-2xl sm:text-3xl font-bold ${font.heading}`} style={{ color: primary }}>{st.value}</p>
                <p className="text-xs text-slate-500 mt-1">{st.label}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* About */}
      {show('about') && (
        <section id="about" className="px-6 sm:px-12 py-14 max-w-5xl mx-auto">
          <p className="text-[11px] font-bold uppercase tracking-widest mb-2" style={{ color: primary }}>About Us</p>
          <h2 className={`text-2xl sm:text-3xl font-bold ${font.heading}`}>{businessName}</h2>
          <p className="text-sm text-slate-600 leading-relaxed mt-3 max-w-3xl">{c.fullDescription || c.shortDescription}</p>
        </section>
      )}

      {/* Services */}
      {show('services') && Array.isArray(c.services) && c.services.length > 0 && (
        <section id="services" className="px-6 sm:px-12 py-14 bg-slate-50 border-y border-slate-200">
          <div className="max-w-5xl mx-auto">
            <p className="text-[11px] font-bold uppercase tracking-widest mb-2" style={{ color: primary }}>Our Services</p>
            <h2 className={`text-2xl sm:text-3xl font-bold mb-8 ${font.heading}`}>What We Offer</h2>
            <div className={`grid gap-5 ${variant === 'minimal-mono' ? 'grid-cols-1 divide-y divide-slate-200' : 'grid-cols-1 sm:grid-cols-3'}`}>
              {c.services.map((s: any, i: number) => (
                <div key={i} className={variant === 'minimal-mono' ? 'py-4' : 'bg-white border border-slate-200 rounded-xl p-5'}>
                  <div className="w-7 h-1 rounded-full mb-3" style={{ backgroundColor: primary }} />
                  <h3 className="font-bold text-sm text-slate-900">{s.title}</h3>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{s.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Pricing */}
      {show('pricing') && Array.isArray(c.pricing) && c.pricing.length > 0 && (
        <section className="px-6 sm:px-12 py-14 max-w-5xl mx-auto">
          <h2 className={`text-2xl font-bold mb-6 ${font.heading}`}>Pricing &amp; Packages</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {c.pricing.map((p: any, i: number) => (
              <div key={i} className="border border-slate-200 rounded-xl p-5">
                <p className="font-bold text-sm text-slate-900">{p.name}</p>
                <p className="text-2xl font-bold mt-2" style={{ color: primary }}>{p.price}</p>
                <p className="text-xs text-slate-600 mt-1.5">{p.detail}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Gallery */}
      {show('gallery') && Array.isArray(c.gallery) && c.gallery.length > 0 && (
        <section id="gallery" className="px-6 sm:px-12 py-14 max-w-5xl mx-auto">
          <h2 className={`text-2xl font-bold mb-6 ${font.heading}`}>Gallery</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {c.gallery.slice(0, 6).map((url: string, i: number) => (
              <div key={i} className="aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                <img src={url} alt={`${businessName} gallery ${i + 1}`} className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Testimonials */}
      {show('testimonials') && Array.isArray(c.testimonials) && c.testimonials.length > 0 && (
        <section className="px-6 sm:px-12 py-14 bg-slate-50 border-y border-slate-200">
          <div className="max-w-5xl mx-auto">
            <h2 className={`text-2xl font-bold mb-6 ${font.heading}`}>Customer Feedback</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {c.testimonials.map((t: any, i: number) => (
                <div key={i} className="bg-white border border-slate-200 rounded-xl p-5">
                  <p className="text-xs text-slate-700 leading-relaxed">&ldquo;{t.text}&rdquo;</p>
                  <p className="text-xs font-bold text-slate-900 mt-3">{t.name}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      {show('faq') && Array.isArray(c.faqs) && c.faqs.length > 0 && (
        <section className="px-6 sm:px-12 py-14 max-w-4xl mx-auto">
          <h2 className={`text-2xl font-bold mb-6 ${font.heading}`}>Frequently Asked Questions</h2>
          <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl bg-white">
            {c.faqs.map((f: any, i: number) => (
              <div key={i} className="p-4">
                <p className="text-xs font-bold text-slate-900">{f.q}</p>
                <p className="text-xs text-slate-600 mt-1">{f.a}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Contact & Footer */}
      {show('contact') && (
        <footer id="contact" className="px-6 sm:px-12 py-12 text-white" style={{ backgroundColor: secondary }}>
          <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-8 text-xs">
            <div className="space-y-2.5">
              <h3 className={`text-lg font-bold ${font.heading}`}>{businessName}</h3>
              <p className="text-slate-300">{c.shortDescription}</p>
              <div className="flex items-center gap-3 pt-2">
                {social?.instagram && <a href={social.instagram} target="_blank" rel="noreferrer"><Instagram className="w-4 h-4" /></a>}
                {social?.facebook && <a href={social.facebook} target="_blank" rel="noreferrer"><Facebook className="w-4 h-4" /></a>}
                {social?.youtube && <a href={social.youtube} target="_blank" rel="noreferrer"><Youtube className="w-4 h-4" /></a>}
              </div>
            </div>
            <div className="space-y-2 text-slate-200">
              {c.phone && <p className="flex items-center gap-2"><Phone className="w-3.5 h-3.5" style={{ color: primary }} /> {c.phone}</p>}
              {c.email && <p className="flex items-center gap-2"><Mail className="w-3.5 h-3.5" style={{ color: primary }} /> {c.email}</p>}
              {c.address && <p className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5" style={{ color: primary }} /> {c.address}{c.city ? `, ${c.city}` : ''}</p>}
              <a href={waHref} className="inline-flex items-center gap-1.5 mt-2 px-3.5 py-2 rounded-lg font-bold text-white" style={{ backgroundColor: primary }}>
                <MessageSquare className="w-3.5 h-3.5" /> Chat on WhatsApp
              </a>
            </div>
          </div>
          <div className="max-w-5xl mx-auto mt-8 pt-4 border-t border-white/10 text-[10px] text-slate-400 flex justify-between">
            <span>&copy; {new Date().getFullYear()} {businessName}</span>
            <span>Powered by Aadvik Solutions</span>
          </div>
        </footer>
      )}
    </div>
  );
};
