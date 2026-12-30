import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  MessageSquare,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { IconRenderer } from '../components/ui/IconRenderer';
import { Button } from '../components/ui/Button';
import { trackWhatsAppClick } from '../lib/analytics';

export const ServiceDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { services, projects, settings } = useSite();

  const service = services.find((s) => s.slug === slug);
  const otherServices = services.filter((s) => s.slug !== slug).slice(0, 6);
  const relatedProjects = projects.slice(0, 3);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (service) {
      document.title = `${service.title} in Raipur, Chhattisgarh | ${settings.company_name}`;
    }
  }, [service, settings.company_name]);

  if (!service) {
    return (
      <div className="pt-36 pb-24 bg-[#FAFAFA] min-h-[70vh] flex items-center justify-center px-4">
        <div className="max-w-lg text-center space-y-5 bg-white rounded-3xl border border-slate-200 p-10 shadow-sm">
          <h1 className="font-display text-3xl font-extrabold text-slate-900">
            Service Not Found
          </h1>
          <p className="text-sm text-slate-600">
            The service page you requested is unavailable. Explore all of our active capabilities below.
          </p>
          <Button to="/services" variant="primary" size="md">
            <ArrowLeft className="w-4 h-4 mr-2" />
            <span>View All Services</span>
          </Button>
        </div>
      </div>
    );
  }

  const waHref = `https://wa.me/917566245566?text=${encodeURIComponent(
    `Hello Aadvik Solutions, I want to enquire about ${service.title}.`
  )}`;

  return (
    <div className="pt-28 sm:pt-32 pb-24 bg-[#FAFAFA]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-8"
        >
          <Link to="/" className="hover:text-[#EA580C] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <Link to="/services" className="hover:text-[#EA580C] transition-colors">
            Services
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-900 font-semibold truncate">{service.title}</span>
        </nav>

        {/* Hero Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-16">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2.5 text-[11px] uppercase tracking-[0.2em] text-[#EA580C] font-bold">
              <span className="w-6 h-px bg-[#FF6B00]" />
              <span>Raipur, Chhattisgarh &amp; Pan India</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.08]">
              {service.title}
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              {service.full_description || service.short_description}
            </p>

            <div className="pt-3 flex flex-wrap gap-3">
              <Button to="/contact" variant="primary" size="lg">
                <span>Start a Project</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
              <Button
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                variant="outline"
                size="lg"
                onClick={() => trackWhatsAppClick(`service_${service.slug}`)}
              >
                <MessageSquare className="w-4 h-4 mr-2 text-[#FF6B00]" />
                <span>Chat on WhatsApp</span>
              </Button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative rounded-3xl overflow-hidden border border-slate-200 bg-white shadow-[0_20px_50px_-20px_rgba(15,23,42,0.16)]">
              <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                <img
                  src={service.image_url || '/og/services.png'}
                  alt={`${service.title} by Aadvik Solutions`}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 flex items-center gap-3.5 border-t border-slate-100">
                <div className="w-11 h-11 rounded-xl bg-orange-50 border border-orange-200 flex items-center justify-center text-[#EA580C] shrink-0">
                  <IconRenderer name={service.icon} className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Core Discipline
                  </div>
                  <div className="text-sm font-bold text-slate-900">
                    {service.short_description}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Key Deliverables */}
        {service.features && service.features.length > 0 && (
          <section className="bg-white rounded-3xl border border-slate-200/90 p-8 sm:p-10 mb-14 shadow-sm">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mb-6">
              What&apos;s Included
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {service.features.map((feature, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-200/70"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#FF6B00] shrink-0 mt-0.5" />
                  <span className="text-sm font-semibold text-slate-800">{feature}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* How We Work */}
        <section className="mb-16">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mb-6">
            Our Execution Process
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { step: '01', title: 'Discover', desc: 'Understand your goals, audience, and current bottlenecks.' },
              { step: '02', title: 'Strategize', desc: 'Build a focused scope, creative direction, and roadmap.' },
              { step: '03', title: 'Execute', desc: 'Deliver assets, campaigns, or code with strict quality checks.' },
              { step: '04', title: 'Scale', desc: 'Track performance and refine what drives measurable results.' },
            ].map((item) => (
              <div
                key={item.step}
                className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm"
              >
                <div className="font-display text-2xl font-extrabold text-[#FF6B00] mb-2">
                  {item.step}
                </div>
                <h3 className="font-bold text-slate-900 mb-1">{item.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Local SEO FAQ for Website Design & Development */}
        {service.slug === 'website-design-development' && (
          <section className="bg-white rounded-3xl border border-slate-200/90 p-8 sm:p-10 mb-14 shadow-sm">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
              Why Choose Aadvik Solutions for Website Development in Raipur?
            </h2>
            <p className="text-sm text-slate-600 mb-6">
              Based in Professor Colony, Patel Para, Raipur, Chhattisgarh (492001), we build fast, mobile-first, SEO-structured websites connected directly to WhatsApp lead capture and analytics.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                {
                  q: 'What types of websites do you develop in Raipur?',
                  a: 'Business websites, React web applications, e-commerce stores, dynamic CMS sites with admin dashboards, landing pages, and self-service websites through our Get Your Website platform.',
                },
                {
                  q: 'Are your websites mobile-friendly and SEO-ready?',
                  a: 'Yes. Every site includes responsive mobile layouts, clean heading hierarchy, canonical URLs, sitemap.xml, Open Graph sharing banners, and structured data ready for Google Search Console.',
                },
                {
                  q: 'Can you connect my website to WhatsApp Business API?',
                  a: 'Yes. We integrate click-to-WhatsApp lead flows and Official Meta WhatsApp Cloud API automation so enquiries route instantly to your team.',
                },
                {
                  q: 'Do you also offer an affordable DIY website option?',
                  a: 'Yes. Small businesses that want to launch quickly can start with our Get Your Website no-code builder — FREE for 7 days, then ₹499/month.',
                },
              ].map((faq) => (
                <div
                  key={faq.q}
                  className="p-5 rounded-2xl bg-slate-50 border border-slate-200/70"
                >
                  <h3 className="font-bold text-sm text-slate-900 mb-1.5">{faq.q}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap gap-3 text-xs font-bold">
              <Link
                to="/get-your-website"
                className="text-[#EA580C] hover:underline inline-flex items-center gap-1"
              >
                <span>Explore DIY Website Builder</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/whatsapp-automation"
                className="text-[#EA580C] hover:underline inline-flex items-center gap-1"
              >
                <span>Connect WhatsApp Automation</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </section>
        )}

        {/* Related Portfolio Case Studies */}
        {relatedProjects.length > 0 && (
          <section className="mb-16">
            <div className="flex items-end justify-between gap-4 mb-6">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                Selected Client Work
              </h2>
              <Link
                to="/portfolio"
                className="text-xs font-bold uppercase tracking-wider text-[#EA580C] hover:underline inline-flex items-center gap-1"
              >
                <span>View All</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedProjects.map((project) => (
                <Link
                  key={project.id}
                  to={`/portfolio/${project.slug}`}
                  className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden hover:border-[#FF6B00]/50 transition-all shadow-sm hover:shadow-md"
                >
                  <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
                    <img
                      src={project.thumbnail_url}
                      alt={project.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-5">
                    <div className="text-[10.5px] font-bold uppercase tracking-widest text-[#EA580C] mb-1">
                      {project.client}
                    </div>
                    <h3 className="font-display text-base font-bold text-slate-900 group-hover:text-[#EA580C] transition-colors">
                      {project.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Other Services Internal Links */}
        <section className="bg-white rounded-3xl border border-slate-200/80 p-8 sm:p-10">
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-900 mb-5">
            Explore Other Services
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {otherServices.map((other) => (
              <Link
                key={other.id}
                to={
                  other.slug === 'whatsapp-api'
                    ? '/whatsapp-automation'
                    : `/services/${other.slug}`
                }
                className="flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl border border-slate-200/80 hover:border-[#FF6B00]/50 hover:bg-orange-50/40 transition-colors text-sm font-semibold text-slate-800"
              >
                <span className="truncate">{other.title}</span>
                <ArrowUpRight className="w-4 h-4 text-[#FF6B00] shrink-0" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
