import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
} from 'lucide-react';
import { useSite } from '../context/SiteContext';
import { Button } from '../components/ui/Button';

export const ProjectDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { projects, services, settings } = useSite();

  const project = projects.find((p) => p.slug === slug);
  const moreProjects = projects.filter((p) => p.slug !== slug).slice(0, 3);
  const featuredServices = services.slice(0, 4);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (project) {
      document.title = `${project.title} — ${project.client} | ${settings.company_name}`;
    }
  }, [project, settings.company_name]);

  if (!project) {
    return (
      <div className="pt-36 pb-24 bg-[#FAFAFA] min-h-[70vh] flex items-center justify-center px-4">
        <div className="max-w-lg text-center space-y-5 bg-white rounded-3xl border border-slate-200 p-10 shadow-sm">
          <h1 className="font-display text-3xl font-extrabold text-slate-900">
            Case Study Not Found
          </h1>
          <p className="text-sm text-slate-600">
            The project case study you requested could not be found. Browse our complete selected works below.
          </p>
          <Button to="/portfolio" variant="primary" size="md">
            <ArrowLeft className="w-4 h-4 mr-2" />
            <span>Back to Portfolio</span>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-28 sm:pt-32 pb-24 bg-[#FAFAFA]">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-8"
        >
          <Link to="/" className="hover:text-[#EA580C] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <Link to="/portfolio" className="hover:text-[#EA580C] transition-colors">
            Portfolio
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-900 font-semibold truncate">{project.title}</span>
        </nav>

        {/* Header */}
        <header className="mb-10 space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] px-3 py-1 rounded-full bg-orange-50 text-[#EA580C] border border-orange-200">
              {project.category}
            </span>
            {project.year && (
              <span className="text-[11px] font-bold tabular-nums px-3 py-1 rounded-full bg-slate-900 text-white">
                {project.year}
              </span>
            )}
          </div>

          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.08]">
            {project.title}
          </h1>

          <p className="text-sm sm:text-base font-semibold text-slate-600">
            Client: <span className="text-slate-900">{project.client}</span>
          </p>
        </header>

        {/* Hero Cover Image */}
        <div className="rounded-3xl overflow-hidden border border-slate-200 bg-slate-100 shadow-[0_24px_60px_-24px_rgba(15,23,42,0.18)] mb-12 aspect-[16/9]">
          <img
            src={project.thumbnail_url}
            alt={`${project.title} — ${project.client}`}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Details Body */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-8 sm:p-10 shadow-sm space-y-8 mb-14">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 mb-2">
              Project Overview
            </h2>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              {project.summary}
            </p>
          </div>

          {project.challenge && (
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 mb-2">
                The Strategic Challenge
              </h2>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {project.challenge}
              </p>
            </div>
          )}

          {project.solution && (
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 mb-2">
                The Solution Engineered
              </h2>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                {project.solution}
              </p>
            </div>
          )}

          {project.results && (
            <div className="p-6 rounded-2xl bg-orange-50 border border-orange-200">
              <h2 className="font-display text-lg font-bold text-[#EA580C] mb-2 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-[#FF6B00]" />
                Project Outcome
              </h2>
              <p className="text-sm sm:text-base text-slate-800 leading-relaxed font-medium">
                {project.results}
              </p>
            </div>
          )}

          {project.tags && project.tags.length > 0 && (
            <div className="pt-6 border-t border-slate-100">
              <div className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3">
                Services Delivered
              </div>
              <div className="flex flex-wrap gap-2">
                {project.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="text-xs font-semibold text-slate-800 bg-slate-100 px-3.5 py-1.5 rounded-full border border-slate-200"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="pt-6 border-t border-slate-100 flex flex-wrap gap-3 justify-between items-center">
            <Link
              to="/portfolio"
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All Selected Works</span>
            </Link>
            <Button to="/contact" variant="primary" size="md">
              <span>Start a Similar Project</span>
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>

        {/* Gallery */}
        {project.gallery_urls && project.gallery_urls.length > 0 && (
          <section className="mb-14">
            <h2 className="font-display text-2xl font-extrabold text-slate-900 mb-5">
              Project Gallery
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {project.gallery_urls.map((url, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 aspect-[16/10]"
                >
                  <img
                    src={url}
                    alt={`${project.title} gallery ${idx + 1}`}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Related Services */}
        <section className="mb-14 bg-white rounded-3xl border border-slate-200/80 p-8">
          <h2 className="font-display text-xl font-extrabold text-slate-900 mb-4">
            Related Services
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {featuredServices.map((srv) => (
              <Link
                key={srv.id}
                to={srv.slug === 'whatsapp-api' ? '/whatsapp-automation' : `/services/${srv.slug}`}
                className="flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200/80 hover:border-[#FF6B00]/50 hover:bg-orange-50/40 text-sm font-semibold text-slate-800 transition-colors"
              >
                <span>{srv.title}</span>
                <ArrowUpRight className="w-4 h-4 text-[#FF6B00]" />
              </Link>
            ))}
          </div>
        </section>

        {/* More Projects */}
        {moreProjects.length > 0 && (
          <section>
            <h2 className="font-display text-2xl font-extrabold text-slate-900 mb-5">
              More Selected Works
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {moreProjects.map((item) => (
                <Link
                  key={item.id}
                  to={`/portfolio/${item.slug}`}
                  className="group bg-white rounded-2xl border border-slate-200/80 overflow-hidden hover:border-[#FF6B00]/50 transition-all shadow-sm"
                >
                  <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
                    <img
                      src={item.thumbnail_url}
                      alt={item.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-5">
                    <div className="text-[10.5px] font-bold uppercase tracking-widest text-[#EA580C] mb-1">
                      {item.client}
                    </div>
                    <h3 className="font-display text-base font-bold text-slate-900 group-hover:text-[#EA580C] transition-colors">
                      {item.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
