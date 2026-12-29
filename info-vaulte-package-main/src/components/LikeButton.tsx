import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { Heart, ThumbsUp } from 'lucide-react-native';
import { formatLikeCount, useLikes } from '../context/LikesContext';
import { COLORS } from '../theme/theme';

interface LikeButtonProps {
  cardId: string;
  cardType?: string;
  compact?: boolean;
  variant?: 'pill' | 'corner';
  icon?: 'thumbs-up' | 'heart';
  toggleable?: boolean;
}

export const LikeButton: React.FC<LikeButtonProps> = React.memo(
  function LikeButton({
    cardId,
    cardType = 'listing',
    compact = false,
    variant = 'pill',
    icon = 'thumbs-up',
    toggleable = false,
  }) {
    const { counts, likedMap, ensureLoaded, likeCard, toggleLikeCard } = useLikes();
    const scaleAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
      ensureLoaded(cardId);
    }, [cardId, ensureLoaded]);

    const liked = Boolean(likedMap[cardId]);
    const count = counts[cardId] ?? 0;

    const handlePress = () => {
      Animated.sequence([
        Animated.timing(scaleAnim, {
          toValue: 1.18,
          duration: 110,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 120,
          useNativeDriver: true,
        }),
      ]).start();
      if (toggleable) {
        void toggleLikeCard(cardId, cardType);
      } else {
        void likeCard(cardId, cardType);
      }
    };

    const isCorner = variant === 'corner';
    const isHeart = icon === 'heart';
    const iconSize = isCorner ? 14 : compact ? 14 : 15;
    const iconColor = isHeart
      ? liked
        ? '#EF4444'
        : '#64748B'
      : liked
        ? '#FFFFFF'
        : '#374151';

    return (
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <TouchableOpacity
          onPress={handlePress}
          activeOpacity={liked && !toggleable ? 1 : 0.78}
          style={[
            styles.btn,
            compact && styles.btnCompact,
            isCorner && styles.btnCorner,
            isHeart && styles.btnHeart,
            liked &&
              (isHeart
                ? styles.btnHeartLiked
                : isCorner
                  ? styles.btnCornerLiked
                  : styles.btnLiked),
          ]}
          accessibilityRole="button"
          accessibilityLabel={
            liked ? `Liked, ${formatLikeCount(count)}` : `Like, ${formatLikeCount(count)}`
          }
        >
          {isHeart ? (
            <Heart
              size={iconSize}
              color={iconColor}
              fill={liked ? '#EF4444' : 'transparent'}
              strokeWidth={2.3}
            />
          ) : (
            <ThumbsUp
              size={iconSize}
              color={iconColor}
              fill={liked ? '#FFFFFF' : 'transparent'}
              strokeWidth={2.3}
            />
          )}
          <Text
            style={[
              styles.text,
              compact && styles.textCompact,
              isCorner && styles.textCorner,
              liked && (isHeart ? styles.textHeartLiked : styles.textLiked),
            ]}
            numberOfLines={1}
          >
            {isCorner ? count : formatLikeCount(count)}
          </Text>
        </TouchableOpacity>
      </Animated.View>
    );
  }
);

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  btnCompact: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    gap: 4,
  },
  btnCorner: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    gap: 5,
    backgroundColor: '#FFFFFF',
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  btnLiked: {
    backgroundColor: '#F97316',
    borderColor: '#F97316',
  },
  btnCornerLiked: {
    backgroundColor: '#F97316',
    borderColor: '#F97316',
  },
  btnHeart: {
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderColor: '#E2E8F0',
  },
  btnHeartLiked: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  text: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  textCompact: {
    fontSize: 11,
  },
  textCorner: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  textLiked: {
    color: '#FFFFFF',
  },
  textHeartLiked: {
    color: '#DC2626',
  },
});
