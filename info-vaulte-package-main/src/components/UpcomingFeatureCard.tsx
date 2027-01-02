import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  Bot,
  Calendar,
  CheckSquare,
  Droplets,
  Dumbbell,
  Film,
  Gamepad2,
  GraduationCap,
  MapPin,
  Megaphone,
  MessageSquare,
  Newspaper,
  QrCode,
  ShoppingBag,
  Trophy,
  Tv,
  UserPlus,
  Users,
  Utensils,
} from 'lucide-react-native';
import {
  UPCOMING_PAGE_COPY,
  UpcomingFeatureIconKey,
  UpcomingFeatureItem,
} from '../data/upcomingFeaturesData';
import { AppLanguage } from '../i18n/translations';
import { COLORS, RADIUS } from '../theme/theme';

interface UpcomingFeatureCardProps {
  feature: UpcomingFeatureItem;
  language: AppLanguage;
  cardWidth: string | number;
}

function renderFeatureIcon(key: UpcomingFeatureIconKey, color: string) {
  const props = { size: 22, color, strokeWidth: 2.2 };
  switch (key) {
    case 'chat':
      return <MessageSquare {...props} />;
    case 'followers':
      return <UserPlus {...props} />;
    case 'emergency':
      return <MapPin {...props} />;
    case 'shopping':
      return <ShoppingBag {...props} />;
    case 'education':
      return <GraduationCap {...props} />;
    case 'movies':
      return <Film {...props} />;
    case 'ai':
      return <Bot {...props} />;
    case 'events':
      return <Calendar {...props} />;
    case 'news':
      return <Newspaper {...props} />;
    case 'qr':
      return <QrCode {...props} />;
    case 'food':
      return <Utensils {...props} />;
    case 'blood':
      return <Droplets {...props} />;
    case 'sports':
      return <Trophy {...props} />;
    case 'communities':
      return <Users {...props} />;
    case 'gym':
      return <Dumbbell {...props} />;
    case 'habits':
      return <CheckSquare {...props} />;
    case 'localUpdates':
      return <Megaphone {...props} />;
    case 'gaming':
      return <Gamepad2 {...props} />;
    case 'anime':
      return <Tv {...props} />;
  }
}

export const UpcomingFeatureCard: React.FC<UpcomingFeatureCardProps> = React.memo(
  function UpcomingFeatureCard({ feature, language, cardWidth }) {
    const [hovered, setHovered] = useState(false);
    const lang = language === 'ta' ? 'ta' : 'en';

    return (
      <View style={[styles.cardWrap, { width: cardWidth as any }]}>
        <Pressable
          onHoverIn={() => setHovered(true)}
          onHoverOut={() => setHovered(false)}
          style={[styles.card, hovered && styles.cardHovered]}
        >
          {/* Top Row: Icon + Feature Number + Coming Soon */}
          <View style={styles.topRow}>
            <View
              style={[
                styles.illustrationBox,
                { backgroundColor: feature.accentBg, borderColor: `${feature.accentColor}30` },
              ]}
            >
              {renderFeatureIcon(feature.icon, feature.accentColor)}
            </View>
            <View style={styles.metaRight}>
              <View style={styles.numberPill}>
                <Text style={styles.numberText}>#{feature.number}</Text>
              </View>
              <View style={styles.comingSoonPill}>
                <Text style={styles.comingSoonText}>
                  {UPCOMING_PAGE_COPY.comingSoonBadge[lang]}
                </Text>
              </View>
            </View>
          </View>

          {/* Category Label */}
          <Text style={[styles.categoryLabel, { color: feature.accentColor }]}>
            {feature.category[lang]}
          </Text>

          {/* Feature Name */}
          <Text style={styles.title}>{feature.title[lang]}</Text>

          {/* Feature Description */}
          <Text style={styles.description}>{feature.description[lang]}</Text>
        </Pressable>
      </View>
    );
  }
);

const styles = StyleSheet.create({
  cardWrap: {
    flexGrow: 0,
    flexShrink: 0,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cardHovered: {
    borderColor: '#FDBA74',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 8,
  },
  illustrationBox: {
    width: 46,
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
  },
  numberPill: {
    backgroundColor: '#111827',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  numberText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  comingSoonPill: {
    backgroundColor: '#FFF7ED',
    borderColor: '#FDBA74',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  comingSoonText: {
    color: '#EA580C',
    fontSize: 10.5,
    fontWeight: '800',
  },
  categoryLabel: {
    fontSize: 11.5,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 6,
    lineHeight: 22,
  },
  description: {
    fontSize: 13.5,
    fontWeight: '500',
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
});
