import React from 'react';
import {
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GovOfficialEmblem } from '../components/GovOfficialEmblem';
import { GOV_APP_CATEGORIES_24 } from '../data/govCategoriesData';
import { GovApplicationItem } from '../data/governmentData';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface GovCategoryDetailScreenProps {
  categoryId: string;
  onBack: () => void;
  onSelectApplication: (app: GovApplicationItem) => void;
}

export const GovCategoryDetailScreen: React.FC<
  GovCategoryDetailScreenProps
> = ({ categoryId, onBack, onSelectApplication }) => {
  const insets = useSafeAreaInsets();
  const category =
    GOV_APP_CATEGORIES_24.find((c) => c.id === categoryId) ??
    GOV_APP_CATEGORIES_24[0];

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 12) }]}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.textInverse} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {category.name}
          </Text>
          <Text style={styles.headerSub} numberOfLines={1}>
            {category.subtitle}
          </Text>
        </View>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.body,
          { paddingBottom: Math.max(insets.bottom, 24) + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.disclaimerBox}>
          <Text style={styles.disclaimerText}>
            Official .gov.in / .nic.in portals only. Clicking Apply Online
            opens the verified government website in your browser.
          </Text>
        </View>

        {category.applications.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyTitle}>No Applications Listed</Text>
            <Text style={styles.emptySub}>
              Verified applications for this category will appear here.
            </Text>
          </View>
        ) : (
          category.applications.map((app) => (
            <View key={app.id} style={styles.appCard}>
              <View style={styles.topRow}>
                <GovOfficialEmblem domain={app.officialDomain} size={50} />
                <View style={styles.infoCol}>
                  <Text style={styles.appName}>{app.name}</Text>
                  <Text style={styles.appDesc} numberOfLines={2}>
                    {app.shortExplanation}
                  </Text>
                  <TouchableOpacity
                    style={styles.domainRow}
                    onPress={() =>
                      app.officialUrl
                        ? Linking.openURL(app.officialUrl).catch(() => {})
                        : undefined
                    }
                    disabled={!app.officialUrl}
                  >
                    <Text style={styles.domainText}>
                      {app.officialUrl
                        ? app.officialDomain
                        : 'Link unavailable'}
                    </Text>
                    {app.officialUrl ? (
                      <ExternalLink size={12} color="#1E3A8A" />
                    ) : null}
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.footerRow}>
                <Text style={styles.deptText} numberOfLines={1}>
                  {app.department}
                </Text>
                <TouchableOpacity
                  style={styles.viewBtn}
                  onPress={() => onSelectApplication(app)}
                >
                  <Text style={styles.viewBtnText}>View Details</Text>
                  <ArrowRight size={13} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  header: {
    backgroundColor: COLORS.secondary,
    paddingHorizontal: SPACING.lg,
    paddingBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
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
  headerTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '800' },
  headerSub: { color: '#D1D5DB', fontSize: 11.5, marginTop: 1 },
  body: {
    padding: SPACING.lg,
    gap: 12,
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
  },
  disclaimerBox: {
    backgroundColor: '#EFF6FF',
    borderRadius: RADIUS.md,
    padding: 10,
  },
  disclaimerText: {
    fontSize: 12,
    color: '#1E3A8A',
    fontWeight: '600',
    lineHeight: 17,
  },
  emptyBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  emptySub: { fontSize: 12.5, color: COLORS.textMuted, textAlign: 'center' },
  appCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 14,
    gap: 12,
    ...SHADOWS.subtle,
  },
  topRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  infoCol: { flex: 1, gap: 4 },
  appName: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary },
  appDesc: { fontSize: 12.5, lineHeight: 18, color: COLORS.textSecondary },
  domainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  domainText: { fontSize: 12, fontWeight: '700', color: '#1E3A8A' },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  deptText: { flex: 1, minWidth: 0, fontSize: 11.5, color: COLORS.textMuted, fontWeight: '600' },
  viewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    minHeight: 36,
    minWidth: 100,
    flexShrink: 0,
    borderRadius: 10,
  },
  viewBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
});
