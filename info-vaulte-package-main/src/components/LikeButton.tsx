import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { ThumbsUp } from 'lucide-react-native';
import { formatLikeCount, useLikes } from '../context/LikesContext';
import { COLORS } from '../theme/theme';

interface LikeButtonProps {
  cardId: string;
  cardType?: string;
  compact?: boolean;
  variant?: 'pill' | 'corner';
  icon?: 'thumbs-up' | 'heart';
  toggleable?: boolean;
  showCount?: boolean;
  inline?: boolean;
}

export const LikeButton: React.FC<LikeButtonProps> = React.memo(
  function LikeButton({
    cardId,
    cardType = 'listing',
    compact = false,
    variant = 'pill',
    toggleable = true,
    showCount = true,
    inline = false,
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
    const iconSize = isCorner ? 18 : compact ? 16 : 20;

    return (
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <TouchableOpacity
          onPress={handlePress}
          activeOpacity={0.75}
          style={[
            styles.btn,
            inline && styles.btnInline,
            compact && styles.btnCompact,
            isCorner && styles.btnCorner,
          ]}
          accessibilityRole="button"
          accessibilityLabel={
            liked ? `Liked, ${formatLikeCount(count)}` : `Like, ${formatLikeCount(count)}`
          }
        >
          <ThumbsUp
            size={iconSize}
            color={COLORS.primary}
            fill={liked ? COLORS.primary : 'transparent'}
            strokeWidth={2.3}
          />
          {showCount ? (
            <Text
              style={[
                styles.text,
                compact && styles.textCompact,
                liked && styles.textLiked,
              ]}
              numberOfLines={1}
            >
              {count}
            </Text>
          ) : null}
        </TouchableOpacity>
      </Animated.View>
    );
  }
);

const styles = StyleSheet.create({
  btn: {
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: 'transparent',
  },
  btnInline: {
    flexDirection: 'row',
    gap: 5,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  btnCompact: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    gap: 1,
  },
  btnCorner: {
    paddingHorizontal: 4,
    paddingVertical: 2,
    backgroundColor: 'transparent',
    borderWidth: 0,
  },
  text: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  textCompact: {
    fontSize: 10.5,
  },
  textLiked: {
    color: COLORS.primary,
    fontWeight: '800',
  },
});
