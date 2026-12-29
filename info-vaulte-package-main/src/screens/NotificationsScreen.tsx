import React, { useMemo } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ArrowLeft,
  Bell,
  BellOff,
  CheckCheck,
  Crown,
  Landmark,
  ShoppingBag,
  TrainFront,
  Trash2,
  Wrench,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ErrorRetryCard } from '../components/ErrorRetryCard';
import { NotificationsSkeleton } from '../components/Skeleton';
import { useLanguage } from '../context/LanguageContext';
import { COLORS, getHeaderTopPadding, RADIUS, SHADOWS, SPACING } from '../theme/theme';
import { NotificationItem } from '../types';

interface NotificationsScreenProps {
  isLoading?: boolean;
  error?: string;
  onRetry?: () => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onClearAll?: () => void;
  onBack: () => void;
}

type SectionKey = 'Today' | 'Yesterday' | 'Earlier';

function classifySection(timeStr: string): SectionKey {
  const lower = (timeStr || '').toLowerCase();
  if (
    lower.includes('just now') ||
    lower.includes('min') ||
    lower.includes('hr') ||
    lower.includes('hour') ||
    lower.includes('today')
  ) {
    return 'Today';
  }
  if (lower.includes('yesterday') || lower.includes('1d') || lower.includes('1 day')) {
    return 'Yesterday';
  }
  return 'Earlier';
}

function getNotificationIcon(category: string, unread: boolean) {
  const lower = (category || '').toLowerCase();
  const color = unread ? COLORS.primary : COLORS.textSecondary;
  if (lower.includes('shop') || lower.includes('offer')) {
    return <ShoppingBag size={18} color={color} strokeWidth={2.2} />;
  }
  if (lower.includes('service')) {
    return <Wrench size={18} color={color} strokeWidth={2.2} />;
  }
  if (lower.includes('vip') || lower.includes('elite') || lower.includes('member')) {
    return <Crown size={18} color="#D97706" strokeWidth={2.2} />;
  }
  if (lower.includes('gov') || lower.includes('scheme')) {
    return <Landmark size={18} color={color} strokeWidth={2.2} />;
  }
  if (lower.includes('train') || lower.includes('bus') || lower.includes('transport')) {
    return <TrainFront size={18} color={color} strokeWidth={2.2} />;
  }
  return <Bell size={18} color={color} strokeWidth={2.2} />;
}

export const NotificationsScreen: React.FC<NotificationsScreenProps> = ({
  isLoading = false,
  error,
  onRetry,
  notifications,
  onMarkAllRead,
  onClearAll,
  onBack,
}) => {
  const insets = useSafeAreaInsets();
  const { t } = useLanguage();
  const unreadCount = notifications.filter((n) => n.unread).length;

  const handleConfirmClearAll = () => {
    if (!onClearAll) return;
    Alert.alert(
      'Clear All Notifications',
      'Are you sure you want to clear all notifications?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Clear All', style: 'destructive', onPress: onClearAll },
      ]
    );
  };

  const grouped = useMemo(() => {
    const sections: Record<SectionKey, NotificationItem[]> = {
      Today: [],
      Yesterday: [],
      Earlier: [],
    };
    for (const item of notifications) {
      sections[classifySection(item.time)].push(item);
    }
    return (['Today', 'Yesterday', 'Earlier'] as SectionKey[]).filter(
      (key) => sections[key].length > 0
    ).map((key) => ({ title: key, items: sections[key] }));
  }, [notifications]);

  return (
    <View style={styles.screen}>
      {/* Fixed Header */}
      <View style={[styles.header, { paddingTop: getHeaderTopPadding(insets.top) }]}>
        <TouchableOpacity
          onPress={onBack}
          style={styles.backBtn}
          accessibilityLabel="Go back"
        >
          <ArrowLeft size={20} color={COLORS.textInverse} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>{t.notificationsTitle}</Text>
          {unreadCount > 0 ? (
            <View style={styles.unreadPill}>
              <Text style={styles.unreadPillText}>{unreadCount} new</Text>
            </View>
          ) : null}
        </View>
        {notifications.length > 0 ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <TouchableOpacity
              onPress={onMarkAllRead}
              style={styles.markBtn}
              disabled={unreadCount === 0}
            >
              <CheckCheck
                size={15}
                color={unreadCount > 0 ? COLORS.primary : COLORS.textMuted}
              />
              <Text
                style={[
                  styles.markText,
                  unreadCount === 0 && { color: COLORS.textMuted },
                ]}
              >
                {t.markAllRead}
              </Text>
            </TouchableOpacity>
            {onClearAll ? (
              <TouchableOpacity
                onPress={handleConfirmClearAll}
                style={styles.markBtn}
                accessibilityLabel="Clear All Notifications"
              >
                <Trash2 size={15} color="#EF4444" />
              </TouchableOpacity>
            ) : null}
          </View>
        ) : (
          <View style={{ width: 36 }} />
        )}
      </View>

      {isLoading ? (
        <NotificationsSkeleton />
      ) : error && onRetry ? (
        <ErrorRetryCard message={error} onRetry={onRetry} />
      ) : notifications.length === 0 ? (
        <View style={styles.emptyWrap}>
          <View style={styles.emptyCircle}>
            <BellOff size={34} color={COLORS.primary} strokeWidth={2} />
          </View>
          <Text style={styles.emptyTitle}>{t.allCaughtUp}</Text>
          <Text style={styles.emptySub}>
            New updates from local shops, services, and government alerts will
            appear here.
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={[
            styles.list,
            { paddingBottom: Math.max(insets.bottom, 24) + 16 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {grouped.map((section) => (
            <View key={section.title} style={styles.section}>
              <Text style={styles.sectionLabel}>{section.title}</Text>
              <View style={styles.sectionCards}>
                {section.items.map((item) => (
                  <View
                    key={item.id}
                    style={[styles.card, item.unread && styles.cardUnread]}
                  >
                    <View
                      style={[
                        styles.iconCircle,
                        item.unread && styles.iconCircleUnread,
                      ]}
                    >
                      {getNotificationIcon(item.category, item.unread)}
                    </View>

                    <View style={styles.cardBody}>
                      <View style={styles.cardTop}>
                        <Text style={styles.catText}>{item.category}</Text>
                        <View style={styles.timeWrap}>
                          <Text style={styles.timeText}>{item.time}</Text>
                          {item.unread ? <View style={styles.unreadDot} /> : null}
                        </View>
                      </View>
                      <Text
                        style={[
                          styles.title,
                          item.unread && styles.titleUnread,
                        ]}
                      >
                        {item.title}
                      </Text>
                      <Text style={styles.message}>{item.message}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    backgroundColor: COLORS.secondary,
    paddingHorizontal: SPACING.lg,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#1F2937',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    color: COLORS.textInverse,
    fontSize: 18,
    fontWeight: '800',
  },
  unreadPill: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.pill,
  },
  unreadPillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  markBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: '#1F2937',
  },
  markText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  list: {
    padding: SPACING.lg,
    gap: SPACING.lg,
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
  },
  section: {
    gap: 8,
  },
  sectionLabel: {
    fontSize: 12.5,
    fontWeight: '800',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginLeft: 2,
  },
  sectionCards: {
    gap: 10,
  },
  card: {
    flexDirection: 'row',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    ...SHADOWS.subtle,
  },
  cardUnread: {
    borderColor: '#FDBA74',
    backgroundColor: '#FFFBF7',
  },
  iconCircle: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCircleUnread: {
    backgroundColor: COLORS.primaryLight,
  },
  cardBody: {
    flex: 1,
    gap: 4,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  catText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  timeWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timeText: {
    color: COLORS.textMuted,
    fontSize: 11.5,
    fontWeight: '600',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 14.5,
    fontWeight: '700',
  },
  titleUnread: {
    fontWeight: '800',
  },
  message: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xxl,
    gap: 10,
  },
  emptyCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  emptySub: {
    fontSize: 13.5,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 300,
  },
});
