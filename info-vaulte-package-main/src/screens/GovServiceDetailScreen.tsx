import React from 'react';
import {
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Landmark,
  MapPin,
  Navigation,
  Phone,
  ShieldCheck,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  GovAnnouncementItem,
  GovApplicationItem,
  GovOfficeItem,
} from '../data/governmentData';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

export type GovDetailPayload =
  | { kind: 'office'; data: GovOfficeItem }
  | { kind: 'application'; data: GovApplicationItem }
  | { kind: 'announcement'; data: GovAnnouncementItem };

interface GovServiceDetailScreenProps {
  payload: GovDetailPayload;
  onBack: () => void;
}

export const GovServiceDetailScreen: React.FC<GovServiceDetailScreenProps> = ({
  payload,
  onBack,
}) => {
  const insets = useSafeAreaInsets();

  const openOfficialUrl = (url: string) => {
    Linking.openURL(url).catch(() => {});
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) }]}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.textInverse} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {payload.kind === 'office'
            ? 'Government Office'
            : payload.kind === 'application'
            ? 'Online Application Guide'
            : 'Official Announcement'}
        </Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {payload.kind === 'office' && (
          <>
            <View style={styles.heroCard}>
              <View style={styles.heroIcon}>
                <Landmark size={24} color={COLORS.textInverse} />
              </View>
              <Text style={styles.title}>{payload.data.name}</Text>
              <Text style={styles.dept}>{payload.data.department}</Text>
              <Text style={styles.updated}>
                Last updated: {payload.data.lastUpdated}
              </Text>
            </View>

            <View style={styles.card}>
              <View style={styles.infoRow}>
                <MapPin size={16} color={COLORS.primary} />
                <Text style={styles.bodyText}>{payload.data.address}</Text>
              </View>
              <View style={styles.infoRow}>
                <Clock size={16} color={COLORS.primary} />
                <Text style={styles.bodyText}>{payload.data.workingHours}</Text>
              </View>
              {payload.data.phone && (
                <TouchableOpacity
                  onPress={() =>
                    Linking.openURL(
                      `tel:${payload.data.phone!.replace(/[^+\d]/g, '')}`
                    ).catch(() => {})
                  }
                  style={styles.infoRow}
                >
                  <Phone size={16} color={COLORS.primary} />
                  <Text style={styles.linkText}>{payload.data.phone}</Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.actionsRow}>
              <TouchableOpacity
                onPress={() => {
                  const url = Platform.select({
                    ios: `https://maps.apple.com/?daddr=${payload.data.latitude},${payload.data.longitude}`,
                    default: `https://www.google.com/maps/dir/?api=1&destination=${payload.data.latitude},${payload.data.longitude}`,
                  });
                  if (url) openOfficialUrl(url);
                }}
                style={styles.outlineBtn}
              >
                <Navigation size={16} color={COLORS.textPrimary} />
                <Text style={styles.outlineBtnText}>Directions</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => openOfficialUrl(payload.data.officialWebsite)}
                style={styles.primaryBtn}
              >
                <ExternalLink size={16} color={COLORS.textInverse} />
                <Text style={styles.primaryBtnText}>Official Website</Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {payload.kind === 'application' && (
          <>
            <View style={styles.heroCard}>
              <View style={styles.heroIcon}>
                <FileText size={24} color={COLORS.textInverse} />
              </View>
              <Text style={styles.title}>{payload.data.name}</Text>
              <Text style={styles.dept}>{payload.data.department}</Text>
              <Text style={styles.bodyText}>
                {payload.data.shortExplanation}
              </Text>
              <Text style={styles.updated}>
                Last updated: {payload.data.lastUpdated}
              </Text>
            </View>

            <View style={styles.securityNote}>
              <ShieldCheck size={17} color={COLORS.primary} />
              <Text style={styles.securityText}>
                {payload.data.instructions}
              </Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Eligibility</Text>
              {payload.data.eligibility.map((e) => (
                <View key={e} style={styles.bulletRow}>
                  <CheckCircle2 size={15} color={COLORS.primary} />
                  <Text style={styles.bodyText}>{e}</Text>
                </View>
              ))}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Required Documents</Text>
              {payload.data.requiredDocuments.map((doc) => (
                <View key={doc} style={styles.bulletRow}>
                  <CheckCircle2 size={15} color={COLORS.primary} />
                  <Text style={styles.bodyText}>{doc}</Text>
                </View>
              ))}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Application Procedure</Text>
              {payload.data.procedure.map((step, idx) => (
                <View key={step} style={styles.bulletRow}>
                  <Text style={styles.stepNum}>{idx + 1}.</Text>
                  <Text style={styles.bodyText}>{step}</Text>
                </View>
              ))}
            </View>

            <TouchableOpacity
              onPress={() => openOfficialUrl(payload.data.officialUrl)}
              style={styles.primaryBtn}
            >
              <ExternalLink size={16} color={COLORS.textInverse} />
              <Text style={styles.primaryBtnText}>
                Open Official Government Portal
              </Text>
            </TouchableOpacity>
          </>
        )}

        {payload.kind === 'announcement' && (
          <>
            <View style={styles.heroCard}>
              <View style={styles.scopeBadge}>
                <Text style={styles.scopeText}>
                  {payload.data.scope} • {payload.data.category}
                </Text>
              </View>
              <Text style={styles.title}>{payload.data.title}</Text>
              <Text style={styles.dept}>{payload.data.department}</Text>
              <Text style={styles.updated}>
                Published: {payload.data.publishedDate} • Last updated:{' '}
                {payload.data.lastUpdated}
              </Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Official Summary</Text>
              <Text style={styles.bodyText}>
                {payload.data.fullDescription}
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => openOfficialUrl(payload.data.officialUrl)}
              style={styles.primaryBtn}
            >
              <ExternalLink size={16} color={COLORS.textInverse} />
              <Text style={styles.primaryBtnText}>
                View Official Source ({payload.data.officialSourceName})
              </Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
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
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1F2937',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    color: COLORS.textInverse,
    fontSize: 17,
    fontWeight: '800',
  },
  scrollContent: {
    padding: SPACING.lg,
    gap: 12,
    paddingBottom: 40,
  },
  heroCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 6,
    ...SHADOWS.card,
  },
  heroIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  scopeBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
  },
  scopeText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '800',
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  dept: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  updated: {
    fontSize: 11.5,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: '#FDBA74',
    borderRadius: RADIUS.md,
    padding: 12,
  },
  securityText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
    lineHeight: 17,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
    ...SHADOWS.subtle,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  stepNum: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.primary,
  },
  bodyText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
  },
  linkText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.primary,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  outlineBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 13,
    borderRadius: RADIUS.pill,
  },
  outlineBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: COLORS.primary,
    paddingVertical: 13,
    paddingHorizontal: 16,
    borderRadius: RADIUS.pill,
    ...SHADOWS.card,
  },
  primaryBtnText: {
    color: COLORS.textInverse,
    fontSize: 13.5,
    fontWeight: '800',
  },
});
