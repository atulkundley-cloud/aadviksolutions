import React from 'react';
import { Compass, Lightbulb, Zap, TrendingUp, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const MethodologySection: React.FC = () => {
  const steps = [
    {
      number: '01',
      title: 'Discover',
      icon: Compass,
      subtitle: 'Market & Brand Architecture',
      description: 'We dissect your existing competitive landscape, user psychology, and market friction points to establish clear strategic foundations.',
      deliverables: ['Brand Audit', 'Competitor Landscape', 'Audience Personas'],
    },
    {
      number: '02',
      title: 'Strategize',
      icon: Lightbulb,
      subtitle: 'Creative Direction & Channel Roadmap',
      description: 'We architect precise creative messaging, visual positioning, and omnichannel marketing funnels engineered for maximum ROI.',
      deliverables: ['Creative Blueprint', 'Channel Strategy', 'Conversion Funnel'],
    },
    {
      number: '03',
      title: 'Execute',
      icon: Zap,
      subtitle: 'Flawless Production & Launch',
      description: 'Tight feedback loops, relentless quality control, and rapid deployment across digital products, ad campaigns, and experiential setups.',
      deliverables: ['Production Assets', 'Live Campaign Launch', 'Quality Assurance'],
    },
    {
      number: '04',
      title: 'Scale',
      icon: TrendingUp,
      subtitle: 'Data-Backed Iteration & Growth',
      description: 'We analyze real performance data, run rapid A/B creative iterations, and scale budgets into verified high-performing channels.',
      deliverables: ['Performance Audits', 'Conversion Optimization', 'Sustainable Scale'],
    },
  ];

  return (
    <section id="process" className="py-24 relative bg-[#FAFAFA] border-t border-slate-200/80 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-20">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#EA580C] font-bold mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B00]" />
            <span>The Blueprint</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight font-display mb-4">
            Our 4-step <span className="gradient-text">methodology.</span>
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            We keep timelines short, feedback loops tight, and execution flawless. Just pure performance and measurable market leadership.
          </p>
        </div>

        {/* 4-Step Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="relative bg-white rounded-2xl p-7 border border-slate-200/80 hover:border-[#FF6B00]/40 transition-all duration-300 hover:-translate-y-2 group flex flex-col justify-between shadow-[0_4px_20px_-4px_rgba(15,23,42,0.05)] hover:shadow-xl"
              >
                <div>
                  {/* Step Header */}
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-3xl font-extrabold text-[#FF6B00] font-display">
                      {step.number}
                    </span>
                    <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center text-slate-700 group-hover:text-[#EA580C] group-hover:bg-orange-100 transition-colors">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>

                  {/* Title & Subtitle */}
                  <h3 className="text-xl font-bold text-slate-900 mb-1.5 group-hover:text-[#EA580C] transition-colors">
                    {step.title}
                  </h3>
                  <div className="text-xs font-semibold text-[#EA580C] mb-3">
                    {step.subtitle}
                  </div>

                  {/* Description */}
                  <p className="text-xs text-slate-600 leading-relaxed mb-6">
                    {step.description}
                  </p>
                </div>

                {/* Deliverables */}
                <div className="pt-4 border-t border-slate-100 space-y-1.5">
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mb-2">
                    Key Outputs
                  </div>
                  {step.deliverables.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs text-slate-700">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B00]" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Learn More Link */}
        <div className="mt-16 text-center">
          <Link
            to="/about"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-slate-950 transition-colors group"
          >
            <span>Read full methodology and company blueprint</span>
            <ArrowRight className="w-4 h-4 text-[#FF6B00] group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </section>
  );
};
