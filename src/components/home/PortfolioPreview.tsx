import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { Project } from '../../types/database';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

export const PortfolioPreview: React.FC = () => {
  const { projects } = useSite();
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  return (
    <section id="work" className="py-24 relative bg-white border-t border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#EA580C] font-bold mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B00]" />
              <span>Selected Portfolio</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight font-display">
              Our <span className="gradient-text">legacy.</span>
            </h2>
          </div>
          <p className="text-sm sm:text-base text-slate-600 max-w-md">
            Measurable results, iconic identities, and large-scale activations executed for visionary brands across industries.
          </p>
        </div>

        {/* Project Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {projects.slice(0, 4).map((project) => (
            <div
              key={project.id}
              onClick={() => setSelectedProject(project)}
              className="group cursor-pointer rounded-2xl overflow-hidden bg-white border border-slate-200/80 hover:border-[#FF6B00]/40 transition-all duration-300 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.05)] hover:shadow-xl flex flex-col"
            >
              {/* Image Container */}
              <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                <img
                  src={project.thumbnail_url}
                  alt={project.title}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent opacity-60" />

                {/* Floating Tags */}
                <div className="absolute top-4 left-4 flex gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-white/95 text-slate-900 border border-slate-200 shadow-sm backdrop-blur-md">
                    {project.category}
                  </span>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-900/80 text-white backdrop-blur-md">
                    {project.year}
                  </span>
                </div>

                <div className="absolute bottom-4 right-4 w-10 h-10 rounded-full bg-white text-slate-900 group-hover:bg-[#FF6B00] group-hover:text-white flex items-center justify-center shadow-md transition-colors duration-300">
                  <ArrowUpRight className="w-5 h-5" />
                </div>
              </div>

              {/* Information */}
              <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                    {project.client}
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-[#EA580C] transition-colors">
                    {project.title}
                  </h3>
                  <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                    {project.summary}
                  </p>
                </div>

                {project.tags && project.tags.length > 0 && (
                  <div className="pt-4 mt-4 border-t border-slate-100 flex flex-wrap gap-1.5">
                    {project.tags.map((tag, tIdx) => (
                      <span
                        key={tIdx}
                        className="text-[11px] text-slate-700 bg-slate-100 px-2.5 py-0.5 rounded border border-slate-200/60 font-medium"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* View Full Portfolio Button */}
        <div className="mt-16 text-center">
          <Button to="/portfolio" size="lg" variant="outline">
            <span>View Full Legacy & Case Studies</span>
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>

      {/* Case Study Detail Modal */}
      <Modal
        isOpen={Boolean(selectedProject)}
        onClose={() => setSelectedProject(null)}
        title={selectedProject?.title}
        maxWidth="2xl"
      >
        {selectedProject && (
          <div className="space-y-6">
            <div className="aspect-[16/9] rounded-xl overflow-hidden bg-slate-100">
              <img
                src={selectedProject.thumbnail_url}
                alt={selectedProject.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <span className="text-xs uppercase tracking-wider text-slate-500 block font-semibold">Client</span>
                <span className="text-base font-bold text-slate-900">{selectedProject.client}</span>
              </div>
              <div>
                <span className="text-xs uppercase tracking-wider text-slate-500 block font-semibold">Year</span>
                <span className="text-base font-bold text-slate-900">{selectedProject.year}</span>
              </div>
              <div>
                <span className="text-xs uppercase tracking-wider text-slate-500 block font-semibold">Domain</span>
                <span className="text-base font-bold text-[#EA580C] uppercase">{selectedProject.category}</span>
              </div>
            </div>

            <div className="space-y-4 text-sm text-slate-700">
              <div>
                <h4 className="text-slate-900 font-bold text-base mb-1">Executive Summary</h4>
                <p className="leading-relaxed">{selectedProject.summary}</p>
              </div>

              {selectedProject.challenge && (
                <div>
                  <h4 className="text-slate-900 font-bold text-base mb-1">The Strategic Challenge</h4>
                  <p className="leading-relaxed">{selectedProject.challenge}</p>
                </div>
              )}

              {selectedProject.solution && (
                <div>
                  <h4 className="text-slate-900 font-bold text-base mb-1">The Solution Engineered</h4>
                  <p className="leading-relaxed">{selectedProject.solution}</p>
                </div>
              )}

              {selectedProject.results && (
                <div className="p-4 rounded-xl bg-orange-50 border border-orange-200">
                  <h4 className="text-[#EA580C] font-bold text-base mb-1 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#FF6B00]" />
                    Measurable Impact & Results
                  </h4>
                  <p className="text-slate-800 leading-relaxed font-medium">{selectedProject.results}</p>
                </div>
              )}
            </div>

            <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
              <Button onClick={() => setSelectedProject(null)} variant="outline" size="sm">
                Close
              </Button>
              <Button to="/contact" variant="primary" size="sm">
                Build Similar Project
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </section>
  );
};
