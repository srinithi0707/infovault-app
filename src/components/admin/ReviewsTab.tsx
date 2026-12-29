import { useState } from 'react';
import { Check, Star, Trash2, X } from 'lucide-react';
import { formatDateTime } from '../../lib/format';
import type { AdminReview } from '../../types/infovault';

interface ReviewsTabProps {
  token: string;
  reviews: AdminReview[];
  onRefresh: () => void;
}

export function ReviewsTab({ token, reviews, onRefresh }: ReviewsTabProps) {
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const filtered = filter === 'all' ? reviews : reviews.filter((r) => r.status === filter);

  const updateStatus = async (id: number, status: 'approved' | 'rejected') => {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/reviews/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Unable to update review status.');
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed.');
    } finally {
      setBusyId(null);
    }
  };

  const deleteReview = async (id: number) => {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/reviews/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Unable to delete review.');
      onRefresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#080808]">Review Moderation</h2>
          <p className="text-xs text-neutral-500">
            Approve genuine submissions to publish them on the website and update the live rating.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-neutral-100 rounded-lg self-start">
          {(['all', 'pending', 'approved', 'rejected'] as const).map((statusKey) => (
            <button
              key={statusKey}
              type="button"
              onClick={() => setFilter(statusKey)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md capitalize transition-colors whitespace-nowrap ${
                filter === statusKey
                  ? 'bg-white text-[#080808] shadow-sm'
                  : 'text-neutral-600 hover:text-[#080808]'
              }`}
            >
              {statusKey}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div role="alert" className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
          {error}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-neutral-200 p-10 text-center text-sm text-neutral-500">
          No {filter === 'all' ? '' : filter} reviews found.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((review) => (
            <div
              key={review.id}
              className="bg-white rounded-xl border border-neutral-200 p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="text-sm font-bold text-[#080808]">{review.userName}</span>
                  <span className="text-xs text-neutral-400">·</span>
                  <span className="inline-flex items-center gap-0.5 text-xs font-mono text-[#080808]">
                    <Star className="w-3.5 h-3.5 fill-[#FF6500] text-[#FF6500]" />
                    {review.rating}/5
                  </span>
                  <span className="text-xs text-neutral-400">·</span>
                  <span
                    className={`text-xs font-semibold capitalize ${
                      review.status === 'approved'
                        ? 'text-green-700'
                        : review.status === 'rejected'
                          ? 'text-red-700'
                          : 'text-[#FF6500]'
                    }`}
                  >
                    {review.status}
                  </span>
                  <span className="text-xs text-neutral-400">·</span>
                  <span className="text-xs text-neutral-500">{formatDateTime(review.createdAt)}</span>
                </div>
                <p className="mt-2.5 text-sm text-neutral-700 leading-relaxed whitespace-pre-line">
                  {review.description}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {review.status !== 'approved' && (
                  <button
                    type="button"
                    disabled={busyId === review.id}
                    onClick={() => updateStatus(review.id, 'approved')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-[#080808] hover:bg-green-700 text-white rounded-md transition-colors disabled:opacity-50"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Approve</span>
                  </button>
                )}
                {review.status !== 'rejected' && (
                  <button
                    type="button"
                    disabled={busyId === review.id}
                    onClick={() => updateStatus(review.id, 'rejected')}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold border border-neutral-300 text-neutral-700 hover:border-red-400 hover:text-red-700 rounded-md transition-colors disabled:opacity-50"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Reject</span>
                  </button>
                )}
                <button
                  type="button"
                  disabled={busyId === review.id}
                  onClick={() => deleteReview(review.id)}
                  className="p-1.5 text-neutral-500 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors disabled:opacity-50"
                  title="Delete review"
                  aria-label="Delete review"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
