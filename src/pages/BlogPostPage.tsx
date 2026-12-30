import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  ChevronRight,
  Clock,
  User,
} from 'lucide-react';
import { BLOG_POSTS } from '../lib/blogData';
import { Button } from '../components/ui/Button';

export const BlogPostPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  const related = BLOG_POSTS.filter((p) => p.slug !== slug).slice(0, 3);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (post) {
      document.title = `${post.title} | Aadvik Solutions`;
    }
  }, [post]);

  if (!post) {
    return (
      <div className="pt-36 pb-24 bg-[#FAFAFA] min-h-[70vh] flex items-center justify-center px-4">
        <div className="max-w-lg text-center space-y-5 bg-white rounded-3xl border border-slate-200 p-10 shadow-sm">
          <h1 className="font-display text-3xl font-extrabold text-slate-900">
            Article Not Found
          </h1>
          <p className="text-sm text-slate-600">
            The guide you requested could not be found. Browse all published insights below.
          </p>
          <Button to="/blog" variant="primary" size="md">
            <ArrowLeft className="w-4 h-4 mr-2" />
            <span>Back to Blog</span>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <article className="pt-28 sm:pt-32 pb-24 bg-[#FAFAFA]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-8"
        >
          <Link to="/" className="hover:text-[#EA580C] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <Link to="/blog" className="hover:text-[#EA580C] transition-colors">
            Blog
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-900 font-semibold truncate">{post.category}</span>
        </nav>

        {/* Article Header */}
        <header className="mb-10 space-y-5">
          <span className="inline-block text-[11px] font-bold uppercase tracking-[0.2em] px-3 py-1 rounded-full bg-orange-50 text-[#EA580C] border border-orange-200">
            {post.category}
          </span>

          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.1]">
            {post.title}
          </h1>

          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            {post.excerpt}
          </p>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500 pt-2 border-t border-slate-200">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
              <User className="w-3.5 h-3.5 text-[#FF6B00]" />
              {post.author}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#FF6B00]" />
              {post.publishedAt}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#FF6B00]" />
              {post.readTime}
            </span>
          </div>
        </header>

        {/* Featured Image */}
        <div className="rounded-3xl overflow-hidden border border-slate-200 bg-white shadow-sm mb-12 aspect-[16/9]">
          <img
            src={post.image}
            alt={post.imageAlt}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Article Content */}
        <div className="bg-white rounded-3xl border border-slate-200/90 p-7 sm:p-12 shadow-sm space-y-10 mb-14">
          {post.sections.map((section, idx) => (
            <section key={idx} className="space-y-4">
              <h2 className="font-display text-2xl font-extrabold text-slate-900 tracking-tight">
                {section.heading}
              </h2>
              {section.paragraphs.map((para, pIdx) => (
                <p
                  key={pIdx}
                  className="text-sm sm:text-base text-slate-700 leading-[1.8]"
                >
                  {para}
                </p>
              ))}
              {section.bullets && section.bullets.length > 0 && (
                <ul className="space-y-2.5 pt-2">
                  {section.bullets.map((bullet, bIdx) => (
                    <li
                      key={bIdx}
                      className="flex items-start gap-3 text-sm sm:text-base text-slate-800"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B00] shrink-0 mt-2.5" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          {/* Contextual Service CTA */}
          <div className="mt-10 pt-8 border-t border-slate-200">
            <div className="rounded-2xl bg-orange-50/80 border border-orange-200 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="max-w-lg">
                <div className="text-[11px] font-bold uppercase tracking-widest text-[#EA580C] mb-1">
                  Recommended Next Step
                </div>
                <p className="text-sm sm:text-base font-semibold text-slate-900">
                  {post.ctaNote}
                </p>
              </div>
              <Button to={post.ctaTo} variant="primary" size="md">
                <span>{post.ctaLabel}</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </div>

        {/* Related Articles */}
        {related.length > 0 && (
          <section>
            <h2 className="font-display text-2xl font-extrabold text-slate-900 mb-5">
              Related Guides
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  to={`/blog/${item.slug}`}
                  className="group bg-white rounded-2xl border border-slate-200/80 p-6 hover:border-[#FF6B00]/50 transition-all shadow-sm flex flex-col justify-between"
                >
                  <div>
                    <div className="text-[10.5px] font-bold uppercase tracking-widest text-[#EA580C] mb-2">
                      {item.category}
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900 group-hover:text-[#EA580C] transition-colors mb-2">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 line-clamp-2">
                      {item.excerpt}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-800 group-hover:text-[#EA580C]">
                    <span>Read Guide</span>
                    <ArrowUpRight className="w-4 h-4 text-[#FF6B00]" />
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
};
