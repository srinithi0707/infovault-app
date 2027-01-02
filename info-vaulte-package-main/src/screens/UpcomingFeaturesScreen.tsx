import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Crown,
  Gamepad2,
  Gift,
  Info,
  ShieldCheck,
  Sparkles,
  Trophy,
  Tv,
  Users,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { UpcomingFeatureCard } from '../components/UpcomingFeatureCard';
import {
  COMMUNITY_HIGHLIGHT_MODULE,
  OFFICIAL_LAUNCH_TARGET_ISO,
  SPORTS_HIGHLIGHT_MODULE,
  UPCOMING_FEATURES_LIST,
  UPCOMING_PAGE_COPY,
} from '../data/upcomingFeaturesData';
import { AppLanguage } from '../i18n/translations';
import { COLORS, RADIUS, SPACING } from '../theme/theme';

interface UpcomingFeaturesScreenProps {
  language: AppLanguage;
  onBack: () => void;
}

interface CountdownParts {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  isComplete: boolean;
}

function getCountdownParts(targetIso: string): CountdownParts {
  const targetMs = Date.parse(targetIso);
  const diffMs = Math.max(0, targetMs - Date.now());
  if (diffMs <= 0) {
    return { days: '00', hours: '00', minutes: '00', seconds: '00', isComplete: true };
  }
  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    days: String(days).padStart(2, '0'),
    hours: pad(hours),
    minutes: pad(minutes),
    seconds: pad(seconds),
    isComplete: false,
  };
}

const UPCOMING_COMMUNITIES = [
  {
    id: 'comm-gaming',
    icon: 'gaming' as const,
    accentColor: '#EA580C',
    accentBg: '#FFF7ED',
    title: {
      en: 'Gaming Community',
      ta: 'கேமிங் சமூகம் (Gaming Community)',
    },
    subtitle: {
      en: 'Planned for Next Update',
      ta: 'அடுத்த பதிப்பில் வருகிறது',
    },
    description: {
      en: 'A dedicated gaming community inside UPM APP. Discover and connect with other gamers, join gaming discussions, and participate in gaming-related groups and activities.',
      ta: 'UPM APP-க்குள் பிரத்யேக கேமிங் சமூகம். பிற விளையாட்டு ஆர்வலர்களைக் கண்டறிந்து இணையலாம், கேமிங் விவாதங்கள் மற்றும் குழு செயல்பாடுகளில் பங்கேற்கலாம்.',
    },
  },
  {
    id: 'comm-anime',
    icon: 'anime' as const,
    accentColor: '#7C3AED',
    accentBg: '#F5F3FF',
    title: {
      en: 'Anime Community',
      ta: 'அனிமே சமூகம் (Anime Community)',
    },
    subtitle: {
      en: 'Planned for Next Update',
      ta: 'அடுத்த பதிப்பில் வருகிறது',
    },
    description: {
      en: 'A dedicated anime community to connect with anime lovers, share your favourite series, join anime discussions, and interact in interest-based community groups.',
      ta: 'அனிமே ரசிகர்களுடன் இணையும் பிரத்யேக சமூகம். பிடித்த தொடர்கள் குறித்த விவாதங்கள் மற்றும் அனிமே சமூகக் குழுக்களில் இணையலாம்.',
    },
  },
];

export const UpcomingFeaturesScreen: React.FC<UpcomingFeaturesScreenProps> = ({
  language,
  onBack,
}) => {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const lang = language === 'ta' ? 'ta' : 'en';
  const isTwoCol = width >= 700;
  const cardWidth = isTwoCol ? '48.8%' : '100%';

  const [countdown, setCountdown] = useState<CountdownParts>(() =>
    getCountdownParts(OFFICIAL_LAUNCH_TARGET_ISO)
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown(getCountdownParts(OFFICIAL_LAUNCH_TARGET_ISO));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const loginCopy = UPCOMING_PAGE_COPY.loginSafetyCopy[lang];
  const unitLabels = UPCOMING_PAGE_COPY.countdownUnits[lang];

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) }]}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn} activeOpacity={0.75}>
          <ArrowLeft size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {UPCOMING_PAGE_COPY.screenTitle[lang]}
          </Text>
        </View>
        <View style={styles.headerBadge}>
          <Sparkles size={16} color="#EA580C" />
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 24) + 28 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.container}>
          {/* 1. Official App Launch Countdown – January 5, 2027 (IST) */}
          <View style={styles.countdownCard}>
            <View style={styles.countdownHeaderRow}>
              <Clock size={16} color="#EA580C" />
              <Text style={styles.countdownHeading}>
                {UPCOMING_PAGE_COPY.countdownHeading[lang]}
              </Text>
            </View>
            <Text style={styles.countdownSubheading}>
              {UPCOMING_PAGE_COPY.countdownSubheading[lang]}
            </Text>

            {countdown.isComplete ? (
              <View style={styles.reachedBox}>
                <Text style={styles.reachedTitle}>
                  {UPCOMING_PAGE_COPY.countdownReachedTitle[lang]}
                </Text>
                <Text style={styles.reachedBody}>
                  {UPCOMING_PAGE_COPY.countdownReachedBody[lang]}
                </Text>
              </View>
            ) : (
              <View style={styles.timerRow}>
                {[
                  { value: countdown.days, label: unitLabels.days },
                  { value: countdown.hours, label: unitLabels.hours },
                  { value: countdown.minutes, label: unitLabels.minutes },
                  { value: countdown.seconds, label: unitLabels.seconds },
                ].map((unit) => (
                  <View key={unit.label} style={styles.timerBox}>
                    <Text style={styles.timerValue}>{unit.value}</Text>
                    <Text style={styles.timerLabel}>{unit.label}</Text>
                  </View>
                ))}
              </View>
            )}

            <Text style={styles.countdownSupport}>
              {UPCOMING_PAGE_COPY.countdownSupport[lang]}
            </Text>
            <View style={styles.storesNotePill}>
              <Text style={styles.storesNoteText}>
                {UPCOMING_PAGE_COPY.countdownStoresNote[lang]}
              </Text>
            </View>
          </View>

          {/* 2. Official App Launch Benefits Announcement */}
          <View style={styles.launchFreeCard}>
            <View style={styles.launchFreeBadge}>
              <Gift size={14} color="#FFFFFF" />
              <Text style={styles.launchFreeBadgeText}>
                {lang === 'ta' ? 'அதிகாரப்பூர்வ வெளியீட்டு சலுகை' : 'OFFICIAL APP LAUNCH BENEFITS'}
              </Text>
            </View>
            <Text style={styles.launchFreeTitle}>
              {lang === 'ta'
                ? 'நற்செய்தி! வரவிருக்கும் அனைத்து வசதிகளும் முற்றிலும் இலவசம்!'
                : 'Great News! All Upcoming Features Will Be FREE!'}
            </Text>
            <Text style={styles.launchFreeBody}>
              {lang === 'ta'
                ? 'அதிகாரப்பூர்வ UPM App வெளியிடப்படும்போது, அறிவிக்கப்பட்ட வரவிருக்கும் வசதிகள் அனைத்தும் பயனர்களுக்கு இலவசமாகக் கிடைக்கும். தகுதியான சுயவிவரங்களை வாங்கும் பயனர்கள் கூடுதல் கட்டணம், ரீசார்ஜ் அல்லது தொடர் சந்தா செலுத்தத் தேவையில்லை.'
                : 'When the official UPM App launches, users will receive free access to the announced upcoming features. Users who purchase eligible profiles will not have to pay additional charges for those announced upcoming features — no additional recharge or recurring payment is required for lifetime profile access.'}
            </Text>
          </View>

          {/* 2B. Premium Version – Next Update */}
          <View style={styles.premiumCard}>
            <View style={styles.premiumTopRow}>
              <View style={styles.premiumBadge}>
                <Crown size={14} color="#111827" />
                <Text style={styles.premiumBadgeText}>PREMIUM</Text>
              </View>
              <View style={styles.premiumNextPill}>
                <Text style={styles.premiumNextText}>
                  {lang === 'ta' ? 'அடுத்த அப்டேட்' : 'NEXT UPDATE'}
                </Text>
              </View>
            </View>
            <Text style={styles.premiumTitle}>
              {lang === 'ta'
                ? 'UPM App – பிரீமியம் பதிப்பு (Premium Version)'
                : 'UPM App – Premium Version'}
            </Text>
            <Text style={styles.premiumSubtitle}>
              {lang === 'ta'
                ? 'உங்கள் வணிகம் மற்றும் தொழில்முறை சுயவிவரத்திற்கு அதிக பார்வை மற்றும் முன்னுரிமை பெற உதவும் பிரீமியம் வசதிகள்.'
                : 'Designed for businesses and professionals who want maximum visibility, priority placement, and Top Ranking benefits.'}
            </Text>
            <View style={styles.premiumBenefitsList}>
              {[
                lang === 'ta'
                  ? 'Top Ranking: தகுதியான சுயவிவரங்களுக்கு அந்தந்த பிரிவில் Top Ranking இடம்'
                  : 'Top Ranking: Eligible profiles receive Top Ranking placement in their respective categories.',
                lang === 'ta'
                  ? 'Premium Profile Visibility: தேடல் மற்றும் பிரிவுகளில் அதிக பார்வை'
                  : 'Premium Profile Visibility across local searches and category listings.',
                lang === 'ta'
                  ? 'Priority Profile Placement: முன்னுரிமை சுயவிவர இடம்'
                  : 'Priority Profile Placement to stand out to local customers.',
                lang === 'ta'
                  ? 'கூடுதல் பிரீமியம் சுயவிவர நன்மைகள்'
                  : 'Additional Premium Profile Benefits and enhanced presentation.',
                lang === 'ta'
                  ? 'வரவிருக்கும் பிரீமியம் வசதிகளுக்கான அணுகல்'
                  : 'Access to upcoming premium features when launched.',
              ].map((benefit, idx) => (
                <View key={`prem-ben-${idx}`} style={styles.premiumBenefitRow}>
                  <CheckCircle2 size={16} color="#FF6900" />
                  <Text style={styles.premiumBenefitText}>{benefit}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* 2C. Lifetime Free Access */}
          <View style={styles.lifetimeCard}>
            <View style={styles.lifetimeHeaderRow}>
              <View style={styles.lifetimeBadge}>
                <ShieldCheck size={14} color="#FFFFFF" />
                <Text style={styles.lifetimeBadgeText}>LIFETIME FREE ACCESS</Text>
              </View>
            </View>
            <Text style={styles.lifetimeHeadline}>
              {lang === 'ta' ? 'ஒருமுறை செலுத்துங்கள். எப்போதும் பயன்படுத்துங்கள்!' : 'Pay Once. Enjoy Forever!'}
            </Text>
            <Text style={styles.lifetimeSub}>
              {lang === 'ta'
                ? 'ஒருமுறை சுயவிவரக் கட்டணம் மட்டும் — வாங்கிய சுயவிவரத்திற்கு வாழ்நாள் அணுகல்.'
                : 'One-time profile purchase with lifetime access to your purchased profile.'}
            </Text>
            <View style={styles.lifetimeGrid}>
              {[
                lang === 'ta' ? 'மாதாந்திர சந்தா இல்லை' : 'No monthly subscription',
                lang === 'ta' ? 'வருடாந்திர சந்தா இல்லை' : 'No yearly subscription',
                lang === 'ta' ? 'ரீசார்ஜ் தேவையில்லை' : 'No recharge required',
                lang === 'ta' ? 'தொடர் கட்டணங்கள் இல்லை' : 'No recurring payments',
                lang === 'ta'
                  ? 'வாங்கிய சுயவிவரத்திற்கு வாழ்நாள் அணுகல்'
                  : 'Lifetime access to the purchased profile',
                lang === 'ta'
                  ? 'அதிகாரப்பூர்வ வெளியீட்டில் வரவிருக்கும் வசதிகள் முற்றிலும் இலவசம்'
                  : 'Upcoming UPM App features completely FREE on official launch (applicable benefits)',
              ].map((item, idx) => (
                <View key={`life-${idx}`} style={styles.lifetimeItemRow}>
                  <CheckCircle2 size={15} color="#EA580C" />
                  <Text style={styles.lifetimeItemText}>{item}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* 2D. First 10,000 Users – Free Access Promotional Announcement */}
          <View style={styles.earlyAccessCard}>
            <View style={styles.earlyBadgeRow}>
              <View style={styles.earlyPill}>
                <Sparkles size={13} color="#EA580C" />
                <Text style={styles.earlyPillText}>
                  {UPCOMING_PAGE_COPY.playStoreLabel[lang]}
                </Text>
              </View>
            </View>
            <Text style={styles.earlyHeading}>
              {UPCOMING_PAGE_COPY.earlyAccessTitle[lang]}
            </Text>
            {UPCOMING_PAGE_COPY.earlyAccessParagraphs[lang].map((para, idx) => (
              <Text
                key={`early-p-${idx}`}
                style={[
                  styles.earlyBody,
                  idx === 0 && styles.earlyBodyHighlight,
                ]}
              >
                {para}
              </Text>
            ))}
          </View>

          {/* 3. Important Login Information & User Guidelines */}
          <View style={styles.infoCard}>
            <View style={styles.infoHeaderRow}>
              <View style={styles.infoIconWrap}>
                <ShieldCheck size={19} color="#EA580C" />
              </View>
              <Text style={styles.infoHeading}>
                {UPCOMING_PAGE_COPY.loginSafetyTitle[lang]}
              </Text>
            </View>

            <View style={styles.loginBodyWrap}>
              <Text style={styles.loginPara}>{loginCopy.greeting}</Text>
              <Text style={styles.loginPara}>{loginCopy.intro}</Text>
              <Text style={styles.loginParaBold}>{loginCopy.recommend}</Text>

              <Text style={styles.loginSubHeading}>{loginCopy.whyTitle}</Text>
              <Text style={styles.loginPara}>{loginCopy.whyBody}</Text>

              <Text style={styles.loginSubHeading}>{loginCopy.reminderTitle}</Text>
              <View style={styles.reminderList}>
                {loginCopy.reminders.map((rem, idx) => (
                  <View key={`rem-${idx}`} style={styles.reminderRow}>
                    <View style={styles.reminderDot} />
                    <Text style={styles.reminderText}>{rem}</Text>
                  </View>
                ))}
              </View>

              <Text style={styles.loginPara}>{loginCopy.closing}</Text>
            </View>

            <View style={styles.guidelinesDivider} />

            <View style={styles.infoHeaderRow}>
              <View style={styles.infoIconWrap}>
                <Info size={18} color="#EA580C" />
              </View>
              <Text style={styles.infoHeading}>
                {UPCOMING_PAGE_COPY.importantInfoTitle[lang]}
              </Text>
            </View>

            <View style={styles.infoList}>
              {UPCOMING_PAGE_COPY.importantInfoItems[lang].map((item, idx) => (
                <View
                  key={`info-item-${item.number}`}
                  style={[
                    styles.infoItem,
                    idx > 0 && styles.infoItemDivider,
                  ]}
                >
                  <View style={styles.infoTitleRow}>
                    <View style={styles.infoNumBadge}>
                      <Text style={styles.infoNumText}>{item.number}</Text>
                    </View>
                    <Text style={styles.infoItemTitle}>{item.title}</Text>
                  </View>
                  <Text style={styles.infoItemBody}>{item.body}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* 4 & 5. Gaming Community & Anime Community – Coming Soon */}
          <Text style={styles.sectionTitle}>
            {UPCOMING_PAGE_COPY.communitiesSectionTitle[lang]}
          </Text>
          <View style={styles.grid}>
            {UPCOMING_COMMUNITIES.map((comm) => (
              <View
                key={comm.id}
                style={[styles.communityCard, { width: cardWidth as any }]}
              >
                <View style={styles.commTopRow}>
                  <View
                    style={[
                      styles.commIconBox,
                      {
                        backgroundColor: comm.accentBg,
                        borderColor: `${comm.accentColor}30`,
                      },
                    ]}
                  >
                    {comm.icon === 'gaming' ? (
                      <Gamepad2 size={22} color={comm.accentColor} strokeWidth={2.2} />
                    ) : (
                      <Tv size={22} color={comm.accentColor} strokeWidth={2.2} />
                    )}
                  </View>
                  <View style={styles.comingSoonTag}>
                    <Text style={styles.comingSoonTagText}>
                      {UPCOMING_PAGE_COPY.comingSoonBadge[lang]}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.commSub, { color: comm.accentColor }]}>
                  {comm.subtitle[lang]}
                </Text>
                <Text style={styles.commTitle}>{comm.title[lang]}</Text>
                <Text style={styles.commDesc}>{comm.description[lang]}</Text>
              </View>
            ))}
          </View>

          {/* 6. Other Upcoming Improvements */}
          <Text style={styles.sectionTitle}>
            {UPCOMING_PAGE_COPY.featuresSectionTitle[lang]} ({UPCOMING_FEATURES_LIST.length})
          </Text>
          <View style={styles.grid}>
            {UPCOMING_FEATURES_LIST.map((feat) => (
              <UpcomingFeatureCard
                key={feat.id}
                feature={feat}
                language={language}
                cardWidth={cardWidth}
              />
            ))}
          </View>

          {/* Sports Module Highlight */}
          <View style={styles.highlightCard}>
            <View style={styles.highlightBadgeRow}>
              <View style={[styles.highlightBadge, { backgroundColor: '#DCFCE7' }]}>
                <Trophy size={14} color="#15803D" />
                <Text style={[styles.highlightBadgeText, { color: '#15803D' }]}>
                  {SPORTS_HIGHLIGHT_MODULE.badge[lang]}
                </Text>
              </View>
              <View style={styles.comingSoonTag}>
                <Text style={styles.comingSoonTagText}>
                  {UPCOMING_PAGE_COPY.comingSoonBadge[lang]}
                </Text>
              </View>
            </View>
            <Text style={styles.highlightTitle}>
              {SPORTS_HIGHLIGHT_MODULE.title[lang]}
            </Text>
            <Text style={styles.highlightDesc}>
              {SPORTS_HIGHLIGHT_MODULE.description[lang]}
            </Text>
            <View style={styles.capabilitiesGrid}>
              {SPORTS_HIGHLIGHT_MODULE.capabilities[lang].map((cap, idx) => (
                <View
                  key={`sports-cap-${idx}`}
                  style={[styles.capItem, { width: isTwoCol ? '48%' : '100%' }]}
                >
                  <CheckCircle2 size={15} color="#16A34A" />
                  <Text style={styles.capText}>{cap}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Community Module Highlight */}
          <View style={styles.highlightCard}>
            <View style={styles.highlightBadgeRow}>
              <View style={[styles.highlightBadge, { backgroundColor: '#FFF7ED' }]}>
                <Users size={14} color="#EA580C" />
                <Text style={[styles.highlightBadgeText, { color: '#EA580C' }]}>
                  {COMMUNITY_HIGHLIGHT_MODULE.badge[lang]}
                </Text>
              </View>
              <View style={styles.comingSoonTag}>
                <Text style={styles.comingSoonTagText}>
                  {UPCOMING_PAGE_COPY.comingSoonBadge[lang]}
                </Text>
              </View>
            </View>
            <Text style={styles.highlightTitle}>
              {COMMUNITY_HIGHLIGHT_MODULE.title[lang]}
            </Text>
            <Text style={styles.highlightDesc}>
              {COMMUNITY_HIGHLIGHT_MODULE.description[lang]}
            </Text>
            <View style={styles.capabilitiesGrid}>
              {COMMUNITY_HIGHLIGHT_MODULE.capabilities[lang].map((cap, idx) => (
                <View
                  key={`comm-cap-${idx}`}
                  style={[styles.capItem, { width: isTwoCol ? '48%' : '100%' }]}
                >
                  <CheckCircle2 size={15} color="#EA580C" />
                  <Text style={styles.capText}>{cap}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Footer Notice & Back to Settings */}
          <View style={styles.footerCard}>
            <Text style={styles.footerText}>
              {UPCOMING_PAGE_COPY.footerNotice[lang]}
            </Text>
            <TouchableOpacity
              style={styles.backSettingsBtn}
              onPress={onBack}
              activeOpacity={0.85}
            >
              <ArrowLeft size={16} color="#FFFFFF" />
              <Text style={styles.backSettingsBtnText}>
                {UPCOMING_PAGE_COPY.backToSettings[lang]}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingBottom: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    gap: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#111827',
  },
  headerBadge: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: 16,
  },
  container: {
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
    gap: 16,
  },
  countdownCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: 18,
    borderWidth: 1.5,
    borderColor: '#FF6900',
    gap: 10,
  },
  countdownHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  countdownHeading: {
    fontSize: 13,
    fontWeight: '900',
    color: '#EA580C',
    letterSpacing: 0.6,
  },
  countdownSubheading: {
    fontSize: 19,
    fontWeight: '900',
    color: '#111827',
    lineHeight: 26,
  },
  timerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    marginVertical: 6,
  },
  timerBox: {
    flex: 1,
    backgroundColor: '#111827',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerValue: {
    fontSize: 26,
    fontWeight: '900',
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
  },
  timerLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FDBA74',
    letterSpacing: 0.7,
    marginTop: 2,
  },
  reachedBox: {
    backgroundColor: '#FFF7ED',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#FDBA74',
    gap: 4,
  },
  reachedTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#EA580C',
  },
  reachedBody: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#111827',
    lineHeight: 20,
  },
  countdownSupport: {
    fontSize: 13.5,
    fontWeight: '500',
    color: '#374151',
    lineHeight: 20,
  },
  storesNotePill: {
    alignSelf: 'flex-start',
    backgroundColor: '#F3F4F6',
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  storesNoteText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#111827',
  },
  earlyAccessCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: 18,
    borderWidth: 1,
    borderColor: '#FDBA74',
    gap: 8,
  },
  earlyBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  earlyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFF7ED',
    borderWidth: 1,
    borderColor: '#FED7AA',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  earlyPillText: {
    color: '#EA580C',
    fontSize: 11.5,
    fontWeight: '800',
  },
  earlyHeading: {
    fontSize: 18.5,
    fontWeight: '900',
    color: '#111827',
    lineHeight: 25,
    marginTop: 2,
  },
  earlyBody: {
    fontSize: 13.5,
    fontWeight: '500',
    color: '#374151',
    lineHeight: 20,
  },
  launchFreeCard: {
    backgroundColor: '#FFF7ED',
    borderRadius: RADIUS.lg,
    padding: 18,
    borderWidth: 1.5,
    borderColor: '#FF6900',
    gap: 8,
  },
  launchFreeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: '#FF6900',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  launchFreeBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  launchFreeTitle: {
    fontSize: 18.5,
    fontWeight: '900',
    color: '#111827',
    lineHeight: 25,
  },
  launchFreeBody: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#374151',
    lineHeight: 20,
  },
  premiumCard: {
    backgroundColor: '#111827',
    borderRadius: RADIUS.lg,
    padding: 18,
    borderWidth: 1.5,
    borderColor: '#FF6900',
    gap: 10,
  },
  premiumTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FBBF24',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  premiumBadgeText: {
    color: '#111827',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  premiumNextPill: {
    backgroundColor: 'rgba(255, 105, 0, 0.18)',
    borderWidth: 1,
    borderColor: '#FF6900',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
  },
  premiumNextText: {
    color: '#FDBA74',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  premiumTitle: {
    fontSize: 19,
    fontWeight: '900',
    color: '#FFFFFF',
    lineHeight: 26,
  },
  premiumSubtitle: {
    fontSize: 13.5,
    fontWeight: '500',
    color: '#D1D5DB',
    lineHeight: 20,
  },
  premiumBenefitsList: {
    gap: 8,
    marginTop: 2,
  },
  premiumBenefitRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
  },
  premiumBenefitText: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '600',
    color: '#F9FAFB',
    lineHeight: 19,
  },
  lifetimeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: 18,
    borderWidth: 1.5,
    borderColor: '#111827',
    gap: 8,
  },
  lifetimeHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  lifetimeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#111827',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
  },
  lifetimeBadgeText: {
    color: '#FBBF24',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  lifetimeHeadline: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FF6900',
    lineHeight: 26,
    marginTop: 2,
  },
  lifetimeSub: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#374151',
    lineHeight: 20,
  },
  lifetimeGrid: {
    gap: 7,
    marginTop: 4,
  },
  lifetimeItemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  lifetimeItemText: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '600',
    color: '#111827',
    lineHeight: 19,
  },
  earlyBodyHighlight: {
    color: '#C2410C',
    fontWeight: '700',
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  infoHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  infoIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoHeading: {
    flex: 1,
    fontSize: 17,
    fontWeight: '800',
    color: '#111827',
    lineHeight: 23,
  },
  loginBodyWrap: {
    gap: 8,
  },
  loginPara: {
    fontSize: 13.5,
    fontWeight: '500',
    color: '#374151',
    lineHeight: 20,
  },
  loginParaBold: {
    fontSize: 13.5,
    fontWeight: '700',
    color: '#111827',
    lineHeight: 20,
  },
  loginSubHeading: {
    fontSize: 14.5,
    fontWeight: '800',
    color: '#111827',
    marginTop: 4,
  },
  reminderList: {
    gap: 6,
    paddingLeft: 4,
  },
  reminderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  reminderDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#EA580C',
  },
  reminderText: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '600',
    color: '#374151',
    lineHeight: 19,
  },
  guidelinesDivider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 16,
  },
  infoList: {
    gap: 12,
  },
  infoItem: {
    gap: 4,
  },
  infoItemDivider: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  infoTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoNumBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoNumText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  infoItemTitle: {
    flex: 1,
    fontSize: 14.5,
    fontWeight: '800',
    color: '#111827',
  },
  infoItemBody: {
    fontSize: 13.5,
    fontWeight: '500',
    color: '#4B5563',
    lineHeight: 20,
    paddingLeft: 30,
  },
  sectionTitle: {
    fontSize: 16.5,
    fontWeight: '900',
    color: '#111827',
    marginTop: 4,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 14,
  },
  communityCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  commTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  commIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  commSub: {
    fontSize: 11.5,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 4,
  },
  commTitle: {
    fontSize: 16.5,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 6,
  },
  commDesc: {
    fontSize: 13.5,
    fontWeight: '500',
    color: '#4B5563',
    lineHeight: 20,
  },
  highlightCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  highlightBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  highlightBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  highlightBadgeText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  comingSoonTag: {
    backgroundColor: '#FFF7ED',
    borderColor: '#FDBA74',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  comingSoonTagText: {
    color: '#EA580C',
    fontSize: 10.5,
    fontWeight: '800',
  },
  highlightTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 6,
  },
  highlightDesc: {
    fontSize: 13.5,
    fontWeight: '500',
    color: '#4B5563',
    lineHeight: 20,
    marginBottom: 12,
  },
  capabilitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
  },
  capItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
  },
  capText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  footerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: 18,
    borderWidth: 1,
    borderColor: '#FED7AA',
    alignItems: 'center',
    gap: 14,
  },
  footerText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#9A3412',
    textAlign: 'center',
    lineHeight: 20,
  },
  backSettingsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingHorizontal: 18,
    paddingVertical: 11,
  },
  backSettingsBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});
