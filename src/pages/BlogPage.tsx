import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, BookOpen, Clock } from 'lucide-react';
import { BLOG_POSTS, BlogPost } from '../lib/blogData';
import { Button } from '../components/ui/Button';

const CATEGORIES: Array<'All' | BlogPost['category']> = [
  'All',
  'WhatsApp Automation',
  'Business Growth',
  'Websites & Digital',
];

export const BlogPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | BlogPost['category']>('All');

  useEffect(() => {
    document.title = 'Insights & Practical Guides | Aadvik Solutions Blog';
    window.scrollTo(0, 0);
  }, []);

  const filteredPosts = useMemo(
    () =>
      selectedCategory === 'All'
        ? BLOG_POSTS
        : BLOG_POSTS.filter((p) => p.category === selectedCategory),
    [selectedCategory]
  );

  return (
    <div className="pt-32 pb-24 bg-[#FAFAFA] min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mb-12">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#EA580C] font-bold mb-4">
            <BookOpen className="w-4 h-4" />
            <span>Insights &amp; Guides</span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.08] mb-5">
            Practical guides for <span className="text-[#FF6B00]">growing businesses.</span>
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            Clear, no-fluff resources on WhatsApp Business API automation, website creation, digital strategy, and operational growth — written for Indian business owners.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap gap-2.5 mb-12">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-colors border ${
                  active
                    ? 'bg-[#FF6B00] text-white border-[#FF6B00] shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-[#FF6B00]/50'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 mb-20">
          {filteredPosts.map((post) => (
            <Link
              key={post.slug}
              to={`/blog/${post.slug}`}
              className="group flex flex-col bg-white rounded-2xl border border-slate-200/90 overflow-hidden hover:border-[#FF6B00]/50 transition-all duration-300 shadow-[0_6px_24px_-12px_rgba(15,23,42,0.08)] hover:shadow-xl"
            >
              <div className="aspect-[16/9] bg-slate-100 overflow-hidden border-b border-slate-100">
                <img
                  src={post.image}
                  alt={post.imageAlt}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold mb-3">
                    <span className="uppercase tracking-wider text-[#EA580C]">
                      {post.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-500 font-medium">
                      <Clock className="w-3 h-3" />
                      {post.readTime}
                    </span>
                  </div>

                  <h2 className="font-display text-xl font-bold text-slate-900 leading-snug mb-2.5 group-hover:text-[#EA580C] transition-colors">
                    {post.title}
                  </h2>

                  <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                    {post.excerpt}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-900 group-hover:text-[#EA580C] transition-colors">
                  <span>Read Guide</span>
                  <ArrowUpRight className="w-4 h-4 text-[#FF6B00]" />
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="bg-[#0F172A] text-white rounded-3xl p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold mb-2">
              Need help putting these ideas into action?
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Start with our free Business Health Check or talk directly to the Aadvik Solutions team about websites, branding, or WhatsApp automation.
            </p>
          </div>
          <Button to="/contact" variant="primary" size="lg">
            <span>Start a Project</span>
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </div>
    </div>
  );
};
