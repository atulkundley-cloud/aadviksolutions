import React, { useEffect, useState } from 'react';
import { Star, CheckCircle, Quote, ExternalLink } from 'lucide-react';
import { useSite } from '../../context/SiteContext';

interface PublicGoogleReview {
  id: string;
  reviewer_name: string;
  reviewer_photo_url: string | null;
  rating: number;
  comment: string;
  owner_reply: string | null;
  review_time: string;
}

const REVIEW_SHARE_URL = 'https://g.page/r/CVVx0MWMTtM-EBM/review';

export const TestimonialsSection: React.FC = () => {
  const { testimonials } = useSite();
  const [googleReviews, setGoogleReviews] = useState<PublicGoogleReview[]>([]);
  const [avgRating, setAvgRating] = useState<number | null>(null);

  useEffect(() => {
    fetch('/api/google-reviews/sync')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.ok && Array.isArray(d.reviews) && d.reviews.length > 0) {
          setGoogleReviews(d.reviews.slice(0, 6));
          setAvgRating(d.average_rating ?? null);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <section className="py-24 relative bg-white border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-[#EA580C] font-bold mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B00]" />
            <span>Client Endorsements</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight font-display mb-4">
            Verified <span className="gradient-text">partnerships.</span>
          </h2>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Real feedback from regional and corporate partners who trusted Aadvik Solutions to build their digital presence and branding.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial) => (
            <div
              key={testimonial.id}
              className="bg-white rounded-2xl p-7 border border-slate-200/80 hover:border-[#FF6B00]/40 transition-all duration-300 flex flex-col justify-between group shadow-[0_4px_20px_-4px_rgba(15,23,42,0.05)] hover:shadow-xl"
            >
              <div>
                {/* Quote Icon & Verified Badge */}
                <div className="flex items-center justify-between mb-6">
                  <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center text-[#FF6B00]">
                    <Quote className="w-5 h-5" />
                  </div>
                  {testimonial.is_verified && (
                    <span className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Verified Client</span>
                    </span>
                  )}
                </div>

                {/* Rating Stars */}
                <div className="flex items-center gap-1 mb-4 text-[#FF6B00]">
                  {[...Array(testimonial.rating || 5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-current" />
                  ))}
                </div>

                {/* Content */}
                <p className="text-sm text-slate-700 leading-relaxed italic mb-6">
                  "{testimonial.content}"
                </p>
              </div>

              {/* Author Info */}
              <div className="pt-4 border-t border-slate-100 flex items-center gap-3">
                {testimonial.avatar_url ? (
                  <img
                    src={testimonial.avatar_url}
                    alt={testimonial.client_name}
                    className="w-11 h-11 rounded-full object-cover border border-slate-200"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-full bg-slate-100 text-slate-800 font-bold flex items-center justify-center border border-slate-200 text-sm">
                    {testimonial.client_name.charAt(0)}
                  </div>
                )}
                <div>
                  <div className="text-sm font-bold text-slate-900 group-hover:text-[#EA580C] transition-colors">
                    {testimonial.client_name}
                  </div>
                  <div className="text-xs text-slate-500">
                    {testimonial.role ? `${testimonial.role}, ` : ''}{testimonial.company}
                  </div>
                  {testimonial.project_name && (
                    <div className="text-[10px] text-[#EA580C] mt-0.5 font-medium">
                      Project: {testimonial.project_name}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Live Google Reviews Strip (synced from /admin/google-reviews) */}
        <div className="mt-16 pt-12 border-t border-slate-200/80">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <div className="text-[11px] uppercase tracking-widest text-[#EA580C] font-bold mb-1">
                Verified on Google Maps
              </div>
              <h3 className="font-display text-2xl font-extrabold text-slate-900 flex items-center gap-2.5">
                <span>Google Reviews</span>
                {avgRating !== null && (
                  <span className="inline-flex items-center gap-1 text-sm font-bold text-[#EA580C] bg-orange-50 border border-orange-200 px-2.5 py-0.5 rounded-full">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    {avgRating} / 5
                  </span>
                )}
              </h3>
            </div>

            <a
              href={REVIEW_SHARE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FF6B00] hover:bg-[#EA580C] text-white text-xs font-bold transition-colors shadow-sm w-fit"
            >
              <Star className="w-3.5 h-3.5 fill-current" />
              <span>Write a Google Review</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {googleReviews.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {googleReviews.map((review) => (
                <div
                  key={review.id}
                  className="bg-[#FAFAFA] rounded-2xl p-6 border border-slate-200/80 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-900">
                        {review.reviewer_name}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-[#FF6B00]">
                        {[...Array(review.rating)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-current" />
                        ))}
                      </span>
                    </div>
                    {review.comment ? (
                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                        &ldquo;{review.comment}&rdquo;
                      </p>
                    ) : (
                      <p className="text-xs text-slate-500 italic">
                        Rated {review.rating} out of 5 stars on Google
                      </p>
                    )}
                  </div>

                  {review.owner_reply && (
                    <div className="pt-3 border-t border-slate-200/70">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#EA580C] mb-1">
                        Response from Aadvik Solutions
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {review.owner_reply}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
