import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  DeviceEventEmitter,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  Edit3,
  MessageSquare,
  Send,
  Star,
  Trash2,
} from 'lucide-react-native';
import {
  BackendProfileReview,
  createProfileReviewApi,
  deleteProfileReviewApi,
  fetchProfileReviewsApi,
  ProfileReviewSummary,
  updateProfileReviewApi,
} from '../api/backendApi';
import { useAuth } from '../context/AuthContext';
import { notifyModal } from '../context/NotificationModalContext';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

interface ReviewsSectionProps {
  targetId: string;
  targetName: string;
  targetType?: 'business' | 'portfolio' | 'emergency' | 'listing';
}

const EMPTY_SUMMARY: ProfileReviewSummary = {
  averageRating: 0,
  totalReviews: 0,
  distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
};

export const ReviewsSection: React.FC<ReviewsSectionProps> = ({
  targetId,
  targetName,
  targetType = 'listing',
}) => {
  const { accessToken, user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState<BackendProfileReview[]>([]);
  const [summary, setSummary] = useState<ProfileReviewSummary>(EMPTY_SUMMARY);

  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);

  const loadReviews = useCallback(async () => {
    if (!targetId) return;
    try {
      const data = await fetchProfileReviewsApi(targetId, accessToken);
      setReviews(data.reviews || []);
      setSummary(data.summary || EMPTY_SUMMARY);
    } catch {
      // keep current state on transient failure
    } finally {
      setLoading(false);
    }
  }, [targetId, accessToken]);

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (active) return loadReviews();
    });
    return () => {
      active = false;
    };
  }, [loadReviews]);

  const myExistingReview = reviews.find((r) => r.isOwner);

  const handleSubmit = async () => {
    if (submitting) return;
    if (!accessToken || !user) {
      notifyModal({
        kind: 'info',
        title: 'Login Required',
        message: 'Please sign in to your InfoVault account to submit a review.',
      });
      return;
    }

    const trimmed = comment.trim();
    if (trimmed.length < 3) {
      notifyModal({
        kind: 'warning',
        title: 'Review Required',
        message: 'Please write at least 3 characters about your experience.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = editingReviewId
        ? await updateProfileReviewApi(
            editingReviewId,
            { rating, comment: trimmed },
            accessToken
          )
        : await createProfileReviewApi(
            targetId,
            { targetType, rating, comment: trimmed },
            accessToken
          );

      setReviews(res.reviews || []);
      setSummary(res.summary || EMPTY_SUMMARY);
      DeviceEventEmitter.emit('infovault:reviewsUpdated', {
        targetId,
        averageRating: res.summary?.averageRating ?? 0,
        reviewCount: res.summary?.totalReviews ?? 0,
      });
      setComment('');
      setRating(5);
      const wasEditing = Boolean(editingReviewId);
      setEditingReviewId(null);
      notifyModal({
        kind: 'success',
        title: wasEditing ? 'Review Updated' : 'Review Submitted',
        message: wasEditing
          ? `Your review for ${targetName} has been updated.`
          : `Thank you for reviewing ${targetName}!`,
      });
    } catch (err) {
      notifyModal({
        kind: 'error',
        title: 'Unable to Submit Review',
        message:
          err instanceof Error
            ? err.message
            : 'Failed to save your review. Please try again.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditPress = (rev: BackendProfileReview) => {
    setEditingReviewId(rev.id);
    setRating(rev.rating);
    setComment(rev.comment);
  };

  const handleDeletePress = (rev: BackendProfileReview) => {
    if (!accessToken) return;
    notifyModal({
      kind: 'confirm',
      destructive: true,
      title: 'Delete Review?',
      message: 'Are you sure you want to delete your review?',
      confirmLabel: 'Delete',
      cancelLabel: 'Cancel',
      onConfirm: async () => {
        try {
          const res = await deleteProfileReviewApi(rev.id, accessToken);
          setReviews(res.reviews || []);
          setSummary(res.summary || EMPTY_SUMMARY);
          DeviceEventEmitter.emit('infovault:reviewsUpdated', {
            targetId,
            averageRating: res.summary?.averageRating ?? 0,
            reviewCount: res.summary?.totalReviews ?? 0,
          });
          if (editingReviewId === rev.id) {
            setEditingReviewId(null);
            setComment('');
            setRating(5);
          }
          notifyModal({
            kind: 'success',
            title: 'Review Deleted',
            message: 'Your review has been removed.',
          });
        } catch (err) {
          notifyModal({
            kind: 'error',
            title: 'Delete Failed',
            message:
              err instanceof Error ? err.message : 'Unable to delete review.',
          });
        }
      },
    });
  };

  const total = summary.totalReviews;

  return (
    <View style={styles.container}>
      {/* A. REVIEW SECTION HEADER */}
      <View style={styles.headerCard}>
        <View style={styles.headerTop}>
          <View style={styles.titleWrap}>
            <MessageSquare size={18} color={COLORS.primary} />
            <Text style={styles.sectionTitle}>Reviews &amp; Ratings</Text>
          </View>
          <View style={styles.scoreBadge}>
            <Text style={styles.scoreBig}>
              {total > 0 ? summary.averageRating.toFixed(1) : '0.0'}
            </Text>
            <Text style={styles.scoreOutOf}> / 5</Text>
            <Star size={16} color="#FFFFFF" fill="#FFFFFF" style={{ marginLeft: 4 }} />
          </View>
        </View>
        <Text style={styles.basedOnText}>
          {total === 0
            ? 'No ratings yet'
            : `Based on ${total} ${total === 1 ? 'review' : 'reviews'}`}
        </Text>

        {/* B. RATING SUMMARY */}
        <View style={styles.distWrap}>
          {([5, 4, 3, 2, 1] as const).map((star) => {
            const count = summary.distribution[star] ?? 0;
            const pct = total > 0 ? Math.round((count / total) * 100) : 0;
            return (
              <View key={star} style={styles.distRow}>
                <Text style={styles.distLabel}>
                  {star} {star === 1 ? 'Star' : 'Stars'}
                </Text>
                <View style={styles.barTrack}>
                  <View style={[styles.barFill, { width: `${pct}%` }]} />
                </View>
                <Text style={styles.distPct}>{pct}%</Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* C. WRITE A REVIEW SECTION */}
      {!myExistingReview || editingReviewId ? (
        <View style={styles.writeCard}>
          <View style={styles.writeHeader}>
            <Text style={styles.writeTitle}>
              {editingReviewId ? 'Edit Your Review' : 'Write a Review'}
            </Text>
            {editingReviewId ? (
              <TouchableOpacity
                onPress={() => {
                  setEditingReviewId(null);
                  setComment('');
                  setRating(5);
                }}
              >
                <Text style={styles.cancelEditText}>Cancel</Text>
              </TouchableOpacity>
            ) : null}
          </View>

          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((star) => {
              const selected = star <= rating;
              return (
                <TouchableOpacity
                  key={star}
                  onPress={() => setRating(star)}
                  activeOpacity={0.7}
                  style={[styles.starBtn, selected && styles.starBtnActive]}
                >
                  <Star
                    size={22}
                    color={selected ? COLORS.primary : '#CBD5E1'}
                    fill={selected ? COLORS.primary : 'transparent'}
                  />
                </TouchableOpacity>
              );
            })}
            <Text style={styles.ratingPill}>{rating}.0 / 5</Text>
          </View>

          <TextInput
            style={styles.textArea}
            value={comment}
            onChangeText={setComment}
            placeholder="Share your experience..."
            placeholderTextColor="#94A3B8"
            multiline
          />

          <TouchableOpacity
            style={[styles.submitBtn, submitting && { opacity: 0.7 }]}
            onPress={() => void handleSubmit()}
            disabled={submitting}
            activeOpacity={0.85}
          >
            {submitting ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <Send size={15} color="#FFFFFF" />
                <Text style={styles.submitBtnText}>
                  {editingReviewId ? 'Update Review' : 'Submit Review'}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      ) : null}

      {/* D & F. REVIEW DISPLAY CARDS / EMPTY STATE */}
      {loading ? (
        <View style={styles.emptyCard}>
          <ActivityIndicator size="small" color={COLORS.primary} />
        </View>
      ) : reviews.length === 0 ? (
        <View style={styles.emptyCard}>
          <Star size={28} color="#CBD5E1" />
          <Text style={styles.emptyTitle}>No reviews yet</Text>
          <Text style={styles.emptySub}>
            Be the first to share your experience.
          </Text>
        </View>
      ) : (
        <View style={styles.list}>
          {reviews.map((rev) => (
            <View key={rev.id} style={styles.reviewCard}>
              <View style={styles.reviewTop}>
                {rev.authorAvatar ? (
                  <Image
                    source={{ uri: rev.authorAvatar }}
                    style={styles.avatar}
                  />
                ) : (
                  <View style={styles.avatarFallback}>
                    <Text style={styles.avatarInitial}>
                      {(rev.authorName || 'U').charAt(0).toUpperCase()}
                    </Text>
                  </View>
                )}

                <View style={{ flex: 1 }}>
                  <Text style={styles.authorName} numberOfLines={1}>
                    {rev.authorName}
                  </Text>
                  <View style={styles.reviewMetaRow}>
                    <View style={styles.miniStars}>
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          size={12}
                          color={s <= rev.rating ? COLORS.primary : '#E2E8F0'}
                          fill={s <= rev.rating ? COLORS.primary : 'transparent'}
                        />
                      ))}
                    </View>
                    <Text style={styles.reviewDate}>
                      {rev.createdAt.slice(0, 10)}
                    </Text>
                  </View>
                </View>

                {rev.isOwner ? (
                  <View style={styles.ownerActions}>
                    <TouchableOpacity
                      onPress={() => handleEditPress(rev)}
                      style={styles.ownerIconBtn}
                      accessibilityLabel="Edit Review"
                    >
                      <Edit3 size={14} color={COLORS.primary} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleDeletePress(rev)}
                      style={[styles.ownerIconBtn, { backgroundColor: '#FEF2F2' }]}
                      accessibilityLabel="Delete Review"
                    >
                      <Trash2 size={14} color={COLORS.badgeRed} />
                    </TouchableOpacity>
                  </View>
                ) : null}
              </View>

              <Text style={styles.reviewComment}>{rev.comment}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 12,
    marginTop: 4,
  },
  headerCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.subtle,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  scoreBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  scoreBig: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  scoreOutOf: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.88)',
  },
  basedOnText: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    marginTop: 4,
    marginBottom: 12,
  },
  distWrap: {
    gap: 7,
  },
  distRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  distLabel: {
    width: 48,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  barTrack: {
    flex: 1,
    height: 8,
    borderRadius: 999,
    backgroundColor: '#F1F5F9',
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: COLORS.primary,
  },
  distPct: {
    width: 36,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'right',
  },
  writeCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
    ...SHADOWS.subtle,
  },
  writeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  writeTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  cancelEditText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  starBtn: {
    padding: 6,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
  },
  starBtnActive: {
    backgroundColor: '#FFF7ED',
  },
  ratingPill: {
    marginLeft: 8,
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primary,
  },
  textArea: {
    minHeight: 86,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: COLORS.textPrimary,
    textAlignVertical: 'top',
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.pill,
    paddingVertical: 13,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '800',
  },
  emptyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    paddingVertical: 28,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginTop: 4,
  },
  emptySub: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  list: {
    gap: 10,
  },
  reviewCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
    ...SHADOWS.subtle,
  },
  reviewTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.borderLight,
  },
  avatarFallback: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.primary,
  },
  authorName: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  reviewMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  miniStars: {
    flexDirection: 'row',
    gap: 2,
  },
  reviewDate: {
    fontSize: 11.5,
    color: COLORS.textMuted,
  },
  ownerActions: {
    flexDirection: 'row',
    gap: 6,
  },
  ownerIconBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewComment: {
    fontSize: 13.5,
    lineHeight: 20,
    color: COLORS.textSecondary,
  },
});
