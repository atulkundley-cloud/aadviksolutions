import React from 'react';
import { Phone, Mail, MapPin, MessageSquare, Instagram, Facebook, Youtube, ArrowRight, Star } from 'lucide-react';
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
 * Switches visual architecture distinctly per `template.layout_variant`.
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
  const heroBgImage = template?.preview_image || c.gallery?.[0] || SAMPLE_WEBSITE_CONTENT.gallery[0];
  const isPhotoBackdrop = ['editorial-warm', 'boutique-soft', 'luxury-dark', 'magazine-showcase', 'panoramic-journal', 'industrial-bold'].includes(variant);
  const isDarkHero = ['luxury-dark', 'industrial-bold', 'bold-typographic', 'minimal-mono', 'editorial-warm', 'magazine-showcase', 'panoramic-journal'].includes(variant);
  const isCenteredHero = ['editorial-warm', 'boutique-soft', 'magazine-showcase', 'luxury-dark'].includes(variant);
  const isSplitHero = ['split-minimal', 'architectural-grid', 'academic-clean', 'corporate-ledger'].includes(variant);

  const waHref = social?.whatsapp || c.whatsapp
    ? `https://wa.me/${String(social?.whatsapp || c.whatsapp).replace(/\D/g, '')}`
    : '#contact';

  return (
    <div className={`w-full bg-white text-slate-900 ${font.body} overflow-hidden`}>
      {/* Header */}
      <header
        className="px-6 py-4 flex items-center justify-between border-b sticky top-0 z-10 backdrop-blur-md"
        style={{
          backgroundColor: isDarkHero ? `${secondary}F0` : 'rgba(255,255,255,0.94)',
          color: isDarkHero ? '#FFFFFF' : '#0F172A',
          borderColor: isDarkHero ? 'rgba(255,255,255,0.12)' : '#E2E8F0',
        }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {c.logoUrl ? (
            <img src={c.logoUrl} alt={businessName} className="h-8 w-8 object-contain rounded" />
          ) : (
            <span
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold shrink-0 shadow-sm"
              style={{ backgroundColor: primary }}
            >
              {(businessName || 'B').slice(0, 1).toUpperCase()}
            </span>
          )}
          <span className={`text-sm sm:text-base font-bold truncate ${font.heading}`}>
            {businessName || 'Your Business'}
          </span>
        </div>
        <nav className="hidden sm:flex items-center gap-5 text-xs font-semibold">
          {show('about') && <a href="#about" className="opacity-80 hover:opacity-100">About</a>}
          {show('services') && <a href="#services" className="opacity-80 hover:opacity-100">Services</a>}
          {show('gallery') && <a href="#gallery" className="opacity-80 hover:opacity-100">Gallery</a>}
          <a
            href={waHref}
            className="px-4 py-2 rounded-full text-white shadow-sm hover:opacity-95 transition-opacity"
            style={{ backgroundColor: primary }}
          >
            {c.ctaText || 'Contact Us'}
          </a>
        </nav>
      </header>

      {/* Hero (Distinct architecture per layout_variant) */}
      {show('hero') && (
        <section
          className={`relative px-6 sm:px-12 py-16 sm:py-24 overflow-hidden ${isCenteredHero ? 'text-center' : ''}`}
          style={{
            backgroundColor: isDarkHero
              ? secondary
              : variant === 'boutique-soft'
              ? '#FDF2F8'
              : '#F8FAFC',
            color: isDarkHero ? '#FFFFFF' : '#0F172A',
          }}
        >
          {/* Full-bleed atmospheric image for editorial / luxury / panoramic variants */}
          {isPhotoBackdrop && (
            <>
              <img
                src={heroBgImage}
                alt={businessName}
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    variant === 'boutique-soft'
                      ? 'linear-gradient(180deg, rgba(253,242,248,0.88) 0%, rgba(255,255,255,0.92) 100%)'
                      : variant === 'luxury-dark' || variant === 'industrial-bold'
                      ? `linear-gradient(125deg, ${secondary}F2 0%, ${secondary}B8 55%, ${primary}66 100%)`
                      : `linear-gradient(180deg, ${secondary}CC 0%, ${secondary}E0 100%)`,
                }}
              />
            </>
          )}

          {/* Subtle ambient radial glow for minimalist / bold typographic variants */}
          {!isPhotoBackdrop && (
            <div
              className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full blur-3xl opacity-20"
              style={{ backgroundColor: primary }}
            />
          )}

          <div
            className={`relative z-[1] max-w-5xl mx-auto ${
              isSplitHero && !isPhotoBackdrop
                ? 'grid grid-cols-1 md:grid-cols-12 gap-8 items-center text-left'
                : ''
            }`}
          >
            <div
              className={
                isCenteredHero
                  ? 'max-w-2xl mx-auto space-y-5'
                  : isSplitHero && !isPhotoBackdrop
                  ? 'md:col-span-7 space-y-5'
                  : 'max-w-2xl space-y-5'
              }
            >
              <span
                className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-widest px-3.5 py-1.5 rounded-full backdrop-blur-sm"
                style={{
                  backgroundColor: isDarkHero && variant !== 'boutique-soft' ? 'rgba(255,255,255,0.14)' : `${primary}18`,
                  color: isDarkHero && variant !== 'boutique-soft' ? '#FFFFFF' : primary,
                  border: `1px solid ${isDarkHero && variant !== 'boutique-soft' ? 'rgba(255,255,255,0.22)' : `${primary}35`}`,
                }}
              >
                <Star className="w-3 h-3 fill-current" />
                {template?.category}
              </span>

              <h1 className={`text-3xl sm:text-5xl font-extrabold leading-[1.08] ${font.heading}`}>
                {c.heroTitle || businessName}
              </h1>

              <p
                className={`text-sm sm:text-base leading-relaxed max-w-xl ${isCenteredHero ? 'mx-auto' : ''} ${
                  isDarkHero && variant !== 'boutique-soft' ? 'text-white/85' : 'text-slate-600'
                }`}
              >
                {c.heroSubtitle}
              </p>

              <div className={`flex flex-wrap gap-3 pt-2 ${isCenteredHero ? 'justify-center' : ''}`}>
                <a
                  href={waHref}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs sm:text-sm font-bold text-white shadow-lg hover:opacity-95 transition-opacity"
                  style={{ backgroundColor: primary }}
                >
                  {c.ctaText || 'Get Started'}
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="#services"
                  className="inline-flex items-center px-6 py-3 rounded-full text-xs sm:text-sm font-semibold border backdrop-blur-sm transition-colors"
                  style={{
                    borderColor: isDarkHero && variant !== 'boutique-soft' ? 'rgba(255,255,255,0.35)' : '#CBD5E1',
                    backgroundColor: isDarkHero && variant !== 'boutique-soft' ? 'rgba(255,255,255,0.08)' : '#FFFFFF',
                  }}
                >
                  Explore Services
                </a>
              </div>
            </div>

            {isSplitHero && !isPhotoBackdrop && (
              <div className="md:col-span-5 relative">
                <div className="rounded-2xl overflow-hidden aspect-[4/3] border border-slate-200/80 shadow-xl">
                  <img src={heroBgImage} alt={businessName} className="w-full h-full object-cover" />
                </div>
                <div
                  className="mt-3 sm:mt-0 sm:absolute sm:-bottom-4 sm:-left-4 bg-white text-slate-900 rounded-xl px-4 py-2.5 shadow-lg border border-slate-200 flex items-center gap-2.5"
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full animate-pulse"
                    style={{ backgroundColor: primary }}
                  />
                  <div className="text-[11px] leading-tight">
                    <div className="font-bold">Open for Enquiries</div>
                    <div className="text-slate-500">Fast WhatsApp response</div>
                  </div>
                </div>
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
                <p className={`text-2xl sm:text-3xl font-extrabold ${font.heading}`} style={{ color: primary }}>
                  {st.value}
                </p>
                <p className="text-xs text-slate-500 font-medium mt-1">{st.label}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* About */}
      {show('about') && (
        <section id="about" className="px-6 sm:px-12 py-14 max-w-5xl mx-auto">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-6 h-0.5 rounded-full" style={{ backgroundColor: primary }} />
            <p className="text-[11px] font-bold uppercase tracking-widest" style={{ color: primary }}>About Us</p>
          </div>
          <h2 className={`text-2xl sm:text-3xl font-bold ${font.heading}`}>{businessName}</h2>
          <p className="text-sm text-slate-600 leading-relaxed mt-3 max-w-3xl">{c.fullDescription || c.shortDescription}</p>
        </section>
      )}

      {/* Services */}
      {show('services') && Array.isArray(c.services) && c.services.length > 0 && (
        <section id="services" className="px-6 sm:px-12 py-14 bg-slate-50 border-y border-slate-200">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-6 h-0.5 rounded-full" style={{ backgroundColor: primary }} />
              <p className="text-[11px] font-bold uppercase tracking-widest" style={{ color: primary }}>Our Services</p>
            </div>
            <h2 className={`text-2xl sm:text-3xl font-bold mb-8 ${font.heading}`}>What We Offer</h2>
            <div className={`grid gap-5 ${variant === 'minimal-mono' ? 'grid-cols-1 divide-y divide-slate-200' : 'grid-cols-1 sm:grid-cols-3'}`}>
              {c.services.map((s: any, i: number) => (
                <div
                  key={i}
                  className={
                    variant === 'minimal-mono'
                      ? 'py-5 flex items-start justify-between gap-4'
                      : 'bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow'
                  }
                >
                  <div>
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold mb-3.5"
                      style={{ backgroundColor: primary }}
                    >
                      0{i + 1}
                    </div>
                    <h3 className="font-bold text-sm text-slate-900">{s.title}</h3>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{s.description}</p>
                  </div>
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
              <div
                key={i}
                className="rounded-2xl p-5 border transition-shadow hover:shadow-md"
                style={{
                  borderColor: i === 1 ? primary : '#E2E8F0',
                  backgroundColor: i === 1 ? `${primary}08` : '#FFFFFF',
                }}
              >
                <p className="font-bold text-sm text-slate-900">{p.name}</p>
                <p className="text-2xl font-extrabold mt-2" style={{ color: primary }}>{p.price}</p>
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
              <div key={i} className="aspect-[4/3] rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shadow-sm">
                <img src={url} alt={`${businessName} gallery ${i + 1}`} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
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
                <div key={i} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                  <div className="flex gap-0.5 mb-3" style={{ color: primary }}>
                    {[0, 1, 2, 3, 4].map((s) => <Star key={s} className="w-3.5 h-3.5 fill-current" />)}
                  </div>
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
          <div className="divide-y divide-slate-200 border border-slate-200 rounded-2xl bg-white overflow-hidden">
            {c.faqs.map((f: any, i: number) => (
              <div key={i} className="p-5">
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
              <p className="text-slate-300 leading-relaxed">{c.shortDescription}</p>
              <div className="flex items-center gap-3 pt-2">
                {social?.instagram && <a href={social.instagram} target="_blank" rel="noreferrer"><Instagram className="w-4 h-4" /></a>}
                {social?.facebook && <a href={social.facebook} target="_blank" rel="noreferrer"><Facebook className="w-4 h-4" /></a>}
                {social?.youtube && <a href={social.youtube} target="_blank" rel="noreferrer"><Youtube className="w-4 h-4" /></a>}
              </div>
            </div>
            <div className="space-y-2.5 text-slate-200">
              {c.phone && <p className="flex items-center gap-2"><Phone className="w-3.5 h-3.5" style={{ color: primary }} /> {c.phone}</p>}
              {c.email && <p className="flex items-center gap-2"><Mail className="w-3.5 h-3.5" style={{ color: primary }} /> {c.email}</p>}
              {c.address && <p className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5" style={{ color: primary }} /> {c.address}{c.city ? `, ${c.city}` : ''}</p>}
              <a href={waHref} className="inline-flex items-center gap-1.5 mt-2 px-4 py-2.5 rounded-full font-bold text-white shadow-sm" style={{ backgroundColor: primary }}>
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
