import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ArrowLeft,
  Crown,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Star,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  EPageDTO,
  fetchEPageBySlug,
  submitEPageReview,
} from '../api/membershipSystemApi';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface EPageScreenProps {
  slug: string;
  onBack: () => void;
  onRequireAuth?: () => void;
}

export const EPageScreen: React.FC<EPageScreenProps> = ({
  slug,
  onBack,
  onRequireAuth,
}) => {
  const insets = useSafeAreaInsets();
  const { customerToken, authStatus } = useAuth();
  const [ePage, setEPage] = useState<EPageDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    let active = true;
    fetchEPageBySlug(slug)
      .then((res) => {
        if (active) setEPage(res.ePage);
      })
      .catch((err) => {
        if (active) setError(err.message || 'E-Page not available');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const handleSubmitReview = async () => {
    if (authStatus !== 'authenticated' || !customerToken) {
      onRequireAuth?.();
      return;
    }
    if (!comment.trim()) return;
    setSubmittingReview(true);
    try {
      await submitEPageReview(
        slug,
        { rating, comment: comment.trim() },
        customerToken
      );
      setComment('');
      const refreshed = await fetchEPageBySlug(slug);
      setEPage(refreshed.ePage);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to post review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!ePage) {
    return (
      <View style={styles.center}>
        <Text style={styles.errText}>{error || 'E-Page not found'}</Text>
        <TouchableOpacity style={styles.backFallback} onPress={onBack}>
          <Text style={styles.backFallbackText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isPremium = ePage.tier === 'PREMIUM';

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) }]}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {ePage.title}
          </Text>
          <Text style={styles.publicUrl}>storemate.in/e/{ePage.slug}</Text>
        </View>
        <View
          style={[
            styles.tierPill,
            isPremium ? styles.premiumPill : styles.basicPill,
          ]}
        >
          {isPremium ? <Crown size={12} color="#92400E" /> : null}
          <Text
            style={[
              styles.tierPillText,
              isPremium ? styles.premiumText : styles.basicText,
            ]}
          >
            {ePage.tier} E-PAGE
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {ePage.coverImage ? (
          <Image source={{ uri: ePage.coverImage }} style={styles.coverImg} />
        ) : null}

        <View style={styles.heroCard}>
          {ePage.logoImage ? (
            <Image source={{ uri: ePage.logoImage }} style={styles.logo} />
          ) : (
            <View style={styles.logoFallback}>
              <Text style={styles.logoInitial}>
                {ePage.title.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
          <Text style={styles.title}>{ePage.title}</Text>
          <Text style={styles.category}>{ePage.category}</Text>
          <View style={styles.locRow}>
            <MapPin size={14} color={COLORS.primary} />
            <Text style={styles.locText}>
              {[ePage.locality, ePage.district].filter(Boolean).join(', ')}
            </Text>
          </View>
          {ePage.avgRating ? (
            <View style={styles.ratingBadge}>
              <Star size={14} color="#F59E0B" fill="#F59E0B" />
              <Text style={styles.ratingText}>
                {ePage.avgRating} ({ePage.reviews.length} reviews)
              </Text>
            </View>
          ) : null}

          <View style={styles.contactRow}>
            {ePage.phone ? (
              <TouchableOpacity
                style={styles.callBtn}
                onPress={() => Linking.openURL(`tel:${ePage.phone}`)}
              >
                <Phone size={15} color="#FFFFFF" />
                <Text style={styles.callBtnText}>Call</Text>
              </TouchableOpacity>
            ) : null}
            {ePage.whatsapp || ePage.phone ? (
              <TouchableOpacity
                style={styles.waBtn}
                onPress={() =>
                  Linking.openURL(
                    `https://wa.me/91${String(ePage.whatsapp || ePage.phone).replace(/\D/g, '').slice(-10)}`
                  )
                }
              >
                <MessageCircle size={15} color="#FFFFFF" />
                <Text style={styles.callBtnText}>WhatsApp</Text>
              </TouchableOpacity>
            ) : null}
            {ePage.email ? (
              <TouchableOpacity
                style={styles.mailBtn}
                onPress={() => Linking.openURL(`mailto:${ePage.email}`)}
              >
                <Mail size={15} color={COLORS.primary} />
                <Text style={styles.mailBtnText}>Email</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.bodyText}>{ePage.description}</Text>
          {ePage.about ? (
            <Text style={styles.bodyText}>{ePage.about}</Text>
          ) : null}
        </View>

        {ePage.items && ePage.items.length > 0 ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>
              {ePage.entityType === 'PORTFOLIO'
                ? 'Projects Portfolio'
                : 'Products & Services'}
            </Text>
            {ePage.items.map((item) => (
              <View key={item.id} style={styles.itemCard}>
                <Text style={styles.itemTitle}>{item.title}</Text>
                <Text style={styles.itemDesc}>{item.description}</Text>
                {item.priceText ? (
                  <Text style={styles.itemPrice}>{item.priceText}</Text>
                ) : null}
                {item.projectLink ? (
                  <TouchableOpacity
                    onPress={() => Linking.openURL(item.projectLink!)}
                    style={styles.linkRow}
                  >
                    <Globe size={13} color={COLORS.primary} />
                    <Text style={styles.linkText}>Open Project Link</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            ))}
          </View>
        ) : null}

        {ePage.allowsReviews ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>
              Customer Reviews & Ratings
            </Text>
            <View style={styles.starRow}>
              {[1, 2, 3, 4, 5].map((n) => (
                <TouchableOpacity key={n} onPress={() => setRating(n)}>
                  <Star
                    size={22}
                    color="#F59E0B"
                    fill={n <= rating ? '#F59E0B' : 'transparent'}
                  />
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              style={styles.reviewInput}
              placeholder="Write your review..."
              value={comment}
              onChangeText={setComment}
              multiline
            />
            <TouchableOpacity
              style={styles.postReviewBtn}
              disabled={submittingReview}
              onPress={handleSubmitReview}
            >
              <Text style={styles.postReviewText}>
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </Text>
            </TouchableOpacity>

            {ePage.reviews.map((rev) => (
              <View key={rev.id} style={styles.reviewItem}>
                <View style={styles.reviewTop}>
                  <Text style={styles.reviewerName}>{rev.reviewerName}</Text>
                  <Text style={styles.reviewScore}>★ {rev.rating}</Text>
                </View>
                <Text style={styles.reviewComment}>{rev.comment}</Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Customer Reviews & Ratings</Text>
            <Text style={styles.bodyText}>
              Reviews & Ratings are unlocked on Premium E-Pages.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  errText: { fontSize: 15, color: COLORS.textSecondary, marginBottom: 12 },
  backFallback: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
  },
  backFallbackText: { color: '#FFFFFF', fontWeight: '700' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  headerTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary },
  publicUrl: { fontSize: 11, color: COLORS.primary, fontWeight: '600' },
  tierPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  premiumPill: { backgroundColor: '#FEF3C7' },
  basicPill: { backgroundColor: '#E5E7EB' },
  tierPillText: { fontSize: 10, fontWeight: '800' },
  premiumText: { color: '#92400E' },
  basicText: { color: '#374151' },
  scrollContent: { padding: SPACING.md, gap: 14, paddingBottom: 40 },
  coverImg: { width: '100%', height: 164, borderRadius: RADIUS.md },
  heroCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 18,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.subtle,
  },
  logo: {
    width: 84,
    height: 84,
    borderRadius: 42,
    marginBottom: 12,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  logoFallback: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  logoInitial: { fontSize: 32, fontWeight: '800', color: COLORS.primary },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.textPrimary, textAlign: 'center' },
  category: { fontSize: 13, fontWeight: '700', color: COLORS.primary, marginTop: 2 },
  locRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 },
  locText: { fontSize: 13, color: COLORS.textSecondary },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFFBEB',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    marginTop: 8,
  },
  ratingText: { fontSize: 12, fontWeight: '700', color: '#92400E' },
  contactRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    minHeight: 40,
    borderRadius: 20,
  },
  waBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#16A34A',
    paddingHorizontal: 16,
    paddingVertical: 10,
    minHeight: 40,
    borderRadius: 20,
  },
  callBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  mailBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 16,
    paddingVertical: 10,
    minHeight: 40,
    borderRadius: 20,
  },
  mailBtnText: { color: COLORS.primary, fontWeight: '700', fontSize: 13 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary },
  bodyText: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 20 },
  itemCard: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.lg,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 4,
  },
  itemTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  itemDesc: { fontSize: 13, color: COLORS.textSecondary },
  itemPrice: { fontSize: 13, fontWeight: '800', color: COLORS.primary },
  linkRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 4 },
  linkText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  starRow: { flexDirection: 'row', gap: 8, marginVertical: 4 },
  reviewInput: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: 10,
    minHeight: 68,
    fontSize: 13,
  },
  postReviewBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    minHeight: 44,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  postReviewText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  reviewItem: {
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 3,
  },
  reviewTop: { flexDirection: 'row', justifyContent: 'space-between' },
  reviewerName: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  reviewScore: { fontSize: 13, fontWeight: '800', color: '#D97706' },
  reviewComment: { fontSize: 13, color: COLORS.textSecondary },
});
