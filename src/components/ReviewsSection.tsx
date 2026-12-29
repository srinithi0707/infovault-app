import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, MessageSquare, Star } from 'lucide-react';
import { formatDate, formatNumber, getInitials } from '../lib/format';
import type { PublicReviewsResponse } from '../types/infovault';

interface ReviewsSectionProps {
  data: PublicReviewsResponse | null;
  loading: boolean;
}

export function ReviewsSection({ data, loading }: ReviewsSectionProps) {
  const [userName, setUserName] = useState('');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [description, setDescription] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const reviews = data?.reviews ?? [];
  const totalReviews = data?.totalReviews ?? 0;
  const averageRating = data?.averageRating ?? null;
  const distribution = data?.distribution ?? { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (userName.trim().length < 2) {
      setError('Please enter your name (at least 2 characters).');
      return;
    }
    if (description.trim().length < 10) {
      setError('Please write at least 10 characters in your review.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/public/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userName: userName.trim(),
          rating,
          description: description.trim(),
          website: honeypot,
        }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(payload.error || 'Could not submit your review. Please try again.');
      }

      setSuccess(
        payload.message || 'Thank you! Your review has been submitted for administrator approval.'
      );
      setUserName('');
      setRating(5);
      setDescription('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="reviews"
      className="py-20 sm:py-24 bg-[#F7F7F8] border-y border-neutral-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-sm font-semibold text-[#FF6500] mb-2">Community Feedback</p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#080808] [text-wrap:balance]">
            User Reviews & Ratings
          </h2>
          <p className="mt-3 text-base text-neutral-600 leading-relaxed">
            Every displayed review is submitted by real visitors and approved by the InfoVault
            team. No synthetic testimonials.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Overall Rating Summary + Approved Reviews */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white rounded-2xl border border-neutral-200 p-6 sm:p-7">
              <div className="flex flex-col sm:flex-row sm:items-center gap-8">
                <div className="text-center sm:text-left sm:pr-8 sm:border-r border-neutral-200 shrink-0">
                  <div className="text-5xl font-bold font-mono tabular-nums text-[#080808]">
                    {averageRating !== null ? averageRating.toFixed(1) : '—'}
                  </div>
                  <div className="mt-2 flex items-center justify-center sm:justify-start gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${
                          averageRating !== null && star <= Math.round(averageRating)
                            ? 'fill-[#FF6500] text-[#FF6500]'
                            : 'text-neutral-300'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-1.5 text-xs text-neutral-500">
                    {formatNumber(totalReviews)} approved{' '}
                    {totalReviews === 1 ? 'review' : 'reviews'}
                  </p>
                </div>

                <div className="flex-1 space-y-2">
                  {[5, 4, 3, 2, 1].map((star) => {
                    const count = distribution[star as 1 | 2 | 3 | 4 | 5] || 0;
                    const pct = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
                    return (
                      <div key={star} className="flex items-center gap-3 text-xs">
                        <span className="w-8 font-medium text-neutral-700 font-mono tabular-nums">
                          {star}★
                        </span>
                        <div className="flex-1 h-2 bg-neutral-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#FF6500] rounded-full transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="w-8 text-right font-mono tabular-nums text-neutral-500">
                          {count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {loading ? (
              <div className="space-y-4">
                {[1, 2].map((n) => (
                  <div
                    key={n}
                    className="h-28 bg-white rounded-2xl border border-neutral-200 animate-pulse"
                  />
                ))}
              </div>
            ) : reviews.length === 0 ? (
              <div className="bg-white rounded-2xl border border-neutral-200 p-10 text-center">
                <MessageSquare className="w-8 h-8 text-neutral-300 mx-auto mb-3" />
                <h3 className="text-base font-bold text-[#080808]">No approved reviews yet</h3>
                <p className="mt-1.5 text-sm text-neutral-500 max-w-sm mx-auto">
                  Be the first to share your experience with InfoVault using the submission form.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <article
                    key={review.id}
                    className="bg-white rounded-2xl border border-neutral-200 p-6"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[#080808] text-white text-xs font-bold flex items-center justify-center shrink-0">
                          {getInitials(review.userName)}
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-[#080808]">{review.userName}</h3>
                          <p className="text-xs text-neutral-500">{formatDate(review.createdAt)}</p>
                        </div>
                      </div>
                      <div
                        className="flex items-center gap-0.5 shrink-0"
                        aria-label={`Rated ${review.rating} out of 5 stars`}
                      >
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-4 h-4 ${
                              star <= review.rating
                                ? 'fill-[#FF6500] text-[#FF6500]'
                                : 'text-neutral-200'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="mt-4 text-sm text-neutral-700 leading-relaxed whitespace-pre-line">
                      {review.description}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Right: Submit a Review Form */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-2xl border border-neutral-200 p-6 sm:p-7 space-y-5"
              noValidate
            >
              <div>
                <h3 className="text-lg font-bold text-[#080808]">Write a Review</h3>
                <p className="mt-1 text-xs text-neutral-500">
                  Submissions are reviewed by an administrator before appearing publicly.
                </p>
              </div>

              {/* Hidden honeypot input for spam protection */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="review-website">Website</label>
                <input
                  id="review-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#080808] mb-2">
                  Your Rating
                </label>
                <div className="flex items-center gap-1.5" role="group" aria-label="Star rating">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = (hoverRating ?? rating) >= star;
                    return (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(null)}
                        className="p-1.5 rounded-lg hover:bg-neutral-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6500]"
                        aria-label={`Rate ${star} ${star === 1 ? 'star' : 'stars'}`}
                      >
                        <Star
                          className={`w-6 h-6 transition-colors ${
                            active ? 'fill-[#FF6500] text-[#FF6500]' : 'text-neutral-300'
                          }`}
                        />
                      </button>
                    );
                  })}
                  <span className="ml-2 text-xs font-mono tabular-nums text-neutral-600">
                    {rating} / 5
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="review-name"
                  className="block text-sm font-medium text-[#080808] mb-1.5"
                >
                  Your Name
                </label>
                <input
                  id="review-name"
                  type="text"
                  required
                  maxLength={80}
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-neutral-300 bg-white text-[#080808] placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FF6500]/30 focus:border-[#FF6500]"
                />
              </div>

              <div>
                <label
                  htmlFor="review-description"
                  className="block text-sm font-medium text-[#080808] mb-1.5"
                >
                  Your Review
                </label>
                <textarea
                  id="review-description"
                  rows={4}
                  required
                  maxLength={1500}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Share how you use InfoVault and what you find helpful..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-neutral-300 bg-white text-[#080808] placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-[#FF6500]/30 focus:border-[#FF6500] resize-y"
                />
                <div className="mt-1 text-right text-[11px] font-mono tabular-nums text-neutral-400">
                  {description.length} / 1500
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div
                  role="status"
                  className="flex items-start gap-2 p-3 rounded-lg bg-[#080808] text-white text-xs"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#FF6500] shrink-0 mt-0.5" />
                  <span>{success}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-5 text-sm font-semibold text-white bg-[#080808] hover:bg-[#1E1E1E] disabled:bg-neutral-400 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6500] focus-visible:ring-offset-2"
              >
                {submitting ? 'Submitting Review…' : 'Submit Review'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
