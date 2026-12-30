import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  HelpCircle,
  MessageSquare,
  ArrowRight,
  Search,
} from 'lucide-react';
import { FAQ_CATEGORIES, FAQ_ITEMS, FaqItem } from '../lib/faqData';
import { Button } from '../components/ui/Button';

export const FaqPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | FaqItem['category']>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0].id);

  const filteredFaqs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      const matchCat = selectedCategory === 'All' || item.category === selectedCategory;
      const matchQuery =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [selectedCategory, searchQuery]);

  return (
    <div className="pt-32 pb-24 bg-[#FAFAFA] min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#EA580C] font-bold mb-4">
            <HelpCircle className="w-4 h-4" />
            <span>Help &amp; FAQs</span>
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.1] mb-4">
            Frequently Asked <span className="text-[#FF6B00]">Questions</span>
          </h1>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            Simple, clear answers about all our services — websites, WhatsApp automation, digital marketing, SEO, branding, software, events, printing, and consulting.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative max-w-xl mx-auto mb-8">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search any question (e.g. website, SEO, WhatsApp, logo)..."
            aria-label="Search frequently asked questions"
            className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-white border border-slate-200 text-sm text-slate-900 placeholder-slate-400 shadow-sm focus:outline-none focus:border-[#FF6B00] focus:ring-2 focus:ring-orange-100"
          />
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {FAQ_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-2 rounded-full text-xs font-bold border transition-all ${
                  active
                    ? 'bg-[#FF6B00] text-white border-[#FF6B00] shadow-sm'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-[#FF6B00]/50'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* FAQ Accordion List */}
        {filteredFaqs.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-3 shadow-sm">
            <p className="text-base font-bold text-slate-900">No matching questions found</p>
            <p className="text-sm text-slate-600">
              Try a different word or clear your search. You can also ask us directly on WhatsApp.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
              }}
              className="text-xs font-bold text-[#EA580C] hover:underline"
            >
              Show All Questions
            </button>
          </div>
        ) : (
          <div className="space-y-3 mb-16">
            {filteredFaqs.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div
                  key={item.id}
                  className={`bg-white rounded-2xl border transition-all ${
                    isOpen
                      ? 'border-[#FF6B00]/50 shadow-md'
                      : 'border-slate-200/90 shadow-sm hover:border-slate-300'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? '' : item.id)}
                    className="w-full text-left px-6 py-5 flex items-start justify-between gap-4"
                  >
                    <div>
                      <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#EA580C] mb-1">
                        {item.category}
                      </span>
                      <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                        {item.question}
                      </h2>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-500 shrink-0 mt-1 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#FF6B00]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 pt-0 text-sm sm:text-[15px] text-slate-600 leading-relaxed border-t border-slate-100 mt-1 pt-4">
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Still Have Questions CTA */}
        <div className="bg-[#0F172A] text-white rounded-3xl p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold mb-2">
              Still have a question?
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Send us a message on WhatsApp or contact our team directly. We are happy to explain everything in simple words.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              href="https://wa.me/917566445566?text=Hello%20Aadvik%20Solutions,%20I%20have%20a%20question%20about%20your%20services."
              target="_blank"
              rel="noopener noreferrer"
              variant="primary"
              size="md"
            >
              <MessageSquare className="w-4 h-4 mr-2" />
              <span>Ask on WhatsApp</span>
            </Button>
            <Button
              to="/contact"
              variant="outline"
              size="md"
              className="!border-white/30 !text-white !bg-white/10 hover:!bg-white/20"
            >
              <span>Contact Us</span>
              <ArrowRight className="w-4 h-4 ml-1.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
