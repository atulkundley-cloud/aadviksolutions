import React, { useEffect, useState } from 'react';
import { Star, CheckCircle2, ExternalLink } from 'lucide-react';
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
          setGoogleReviews(d.reviews.slice(0, 3));
          setAvgRating(d.average_rating ?? null);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <section className="py-12 sm:py-16 relative bg-white border-t border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Compact Aligned Header Bar (combines Client Endorsements + Google Reviews CTA) */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#EA580C] font-bold mb-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF6B00]" />
              <span>Client Endorsements</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight font-display">
              Verified <span className="gradient-text">partnerships.</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {avgRating !== null && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-orange-50 border border-orange-200 text-xs font-bold text-[#EA580C]">
                <Star className="w-3.5 h-3.5 fill-current" />
                <span>{avgRating} / 5 on Google</span>
              </span>
            )}
            <a
              href={REVIEW_SHARE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-900 hover:bg-[#FF6B00] text-white text-xs font-semibold transition-colors"
            >
              <Star className="w-3 h-3 fill-current" />
              <span>Write a Google Review</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Compact, Uniform Client Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {testimonials.slice(0, 3).map((testimonial) => (
            <div
              key={testimonial.id}
              className="bg-[#FAFAFA] rounded-xl p-5 border border-slate-200/80 hover:border-[#FF6B00]/40 transition-colors flex flex-col justify-between gap-4 h-full"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <div className="flex items-center gap-0.5 text-[#FF6B00]">
                    {[...Array(testimonial.rating || 5)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-current" />
                    ))}
                  </div>
                  {testimonial.is_verified && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      Verified
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed line-clamp-3">
                  &ldquo;{testimonial.content}&rdquo;
                </p>
              </div>

              <div className="pt-3 border-t border-slate-200/70 flex items-center gap-2.5">
                {testimonial.avatar_url ? (
                  <img
                    src={testimonial.avatar_url}
                    alt={testimonial.client_name}
                    className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-white text-slate-800 font-bold flex items-center justify-center border border-slate-200 text-xs shrink-0">
                    {testimonial.client_name.charAt(0)}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 truncate">
                    {testimonial.client_name}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {testimonial.role ? `${testimonial.role}, ` : ''}
                    {testimonial.company}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Compact Live Google Reviews Strip (only when synced reviews exist) */}
        {googleReviews.length > 0 && (
          <div className="mt-5 pt-5 border-t border-slate-200/70">
            <div className="text-[10.5px] font-bold uppercase tracking-widest text-slate-500 mb-3">
              Latest Google Reviews
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {googleReviews.map((review) => (
                <div
                  key={review.id}
                  className="bg-white rounded-xl p-4 border border-slate-200/80 flex flex-col justify-between gap-2.5 h-full"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-xs font-bold text-slate-900 truncate">
                        {review.reviewer_name}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-[#FF6B00] shrink-0">
                        {[...Array(review.rating)].map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-current" />
                        ))}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                      {review.comment
                        ? `\u201C${review.comment}\u201D`
                        : `Rated ${review.rating}/5 on Google`}
                    </p>
                  </div>

                  {review.owner_reply && (
                    <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-500 line-clamp-1">
                      <span className="font-semibold text-[#EA580C]">Reply: </span>
                      {review.owner_reply}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
