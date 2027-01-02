import React, { useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ArrowLeft,
  Check,
  ChevronRight,
  CreditCard,
  FileText,
  HelpCircle,
  Languages,
  LogOut,
  PlusCircle,
  Shield,
  UserCheck,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { useLocationBranding } from '../context/LocationBrandingContext';
import { notifyModal } from '../context/NotificationModalContext';
import {
  INFOVAULT_PRIVACY_POLICY,
  INFOVAULT_TERMS_AND_CONDITIONS,
} from '../data/legalDocuments';
import { AppLanguage, TRANSLATIONS } from '../i18n/translations';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface SettingsScreenProps {
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  onBack: () => void;
  onNavigateBusiness: (mode: 'view' | 'create' | 'edit', profileId?: string) => void;
  onNavigatePortfolio: (mode: 'view' | 'create' | 'edit', profileId?: string) => void;
  onOpenCreateProfileWizard?: (
    initialProfileType?: 'business' | 'professional' | 'student' | 'emergency'
  ) => void;
  onOpenAdminFormBuilder?: () => void;
  onOpenAdminEmergency?: () => void;
  onSelectEmergencyProvider?: (providerId: string) => void;
  onOpenPaymentHistory?: () => void;
  onOpenManageAccounts?: () => void;
  onSubmitSupport: (subject: string, description: string) => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  language,
  onChangeLanguage,
  onBack,
  onNavigateBusiness,
  onOpenCreateProfileWizard,
  onOpenPaymentHistory,
  onOpenManageAccounts,
  onSubmitSupport,
}) => {
  const insets = useSafeAreaInsets();
  const { user, logout } = useAuth();
  const { appName } = useLocationBranding();
  const t = TRANSLATIONS[language];

  const [languageModalOpen, setLanguageModalOpen] = useState(false);
  const [supportModalOpen, setSupportModalOpen] = useState(false);
  const [supportSubject, setSupportSubject] = useState('');
  const [supportDesc, setSupportDesc] = useState('');
  const [legalDocModal, setLegalDocModal] = useState<'terms' | 'privacy' | null>(
    null
  );
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = () => {
    if (loggingOut) return;
    notifyModal({
      kind: 'confirm',
      destructive: true,
      title: 'Logout?',
      message: `Are you sure you want to log out of your ${appName} account?`,
      confirmLabel: 'Logout',
      cancelLabel: 'Cancel',
      onConfirm: async () => {
        setLoggingOut(true);
        try {
          await logout();
        } finally {
          setLoggingOut(false);
        }
      },
    });
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) }]}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>{t.settingsTitle}</Text>
          {user ? (
            <Text style={styles.headerSub} numberOfLines={1}>
              {user.fullName} • @{user.username}
            </Text>
          ) : null}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 24) + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* CREATE PROFILE */}
        <Text style={styles.sectionLabel}>CREATE PROFILE</Text>
        <View style={styles.listCard}>
          <TouchableOpacity
            style={styles.row}
            onPress={() =>
              onOpenCreateProfileWizard
                ? onOpenCreateProfileWizard()
                : onNavigateBusiness('create')
            }
            activeOpacity={0.75}
          >
            <View style={styles.rowLeft}>
              <View style={styles.iconWrap}>
                <PlusCircle size={18} color={COLORS.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>Create Profile</Text>
                <Text style={styles.rowSub}>
                  Business, Portfolio, Student Portfolio, or Emergency
                </Text>
              </View>
            </View>
            <ChevronRight size={18} color="#9CA3AF" />
          </TouchableOpacity>

          {onOpenManageAccounts ? (
            <>
              <View style={styles.divider} />
              <TouchableOpacity
                style={styles.row}
                onPress={onOpenManageAccounts}
                activeOpacity={0.75}
              >
                <View style={styles.rowLeft}>
                  <View style={styles.iconWrap}>
                    <UserCheck size={18} color={COLORS.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowTitle}>Manage Accounts</Text>
                    <Text style={styles.rowSub}>
                      View, edit, or delete your created profiles
                    </Text>
                  </View>
                </View>
                <ChevronRight size={18} color="#9CA3AF" />
              </TouchableOpacity>
            </>
          ) : null}
        </View>

        {/* CONSOLIDATED SETTINGS */}
        <Text style={styles.sectionLabel}>SETTINGS</Text>
        <View style={styles.listCard}>
          <TouchableOpacity
            style={styles.row}
            onPress={() => setLanguageModalOpen(true)}
            activeOpacity={0.75}
          >
            <View style={styles.rowLeft}>
              <View style={styles.iconWrap}>
                <Languages size={18} color={COLORS.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowTitle}>{t.languageLabel}</Text>
                <Text style={styles.rowSub}>
                  {language === 'ta' ? 'தமிழ் (Tamil)' : 'English'}
                </Text>
              </View>
            </View>
            <ChevronRight size={18} color="#9CA3AF" />
          </TouchableOpacity>
          <View style={styles.divider} />

          {onOpenPaymentHistory ? (
            <>
              <TouchableOpacity
                style={styles.row}
                onPress={onOpenPaymentHistory}
                activeOpacity={0.75}
              >
                <View style={styles.rowLeft}>
                  <View style={styles.iconWrap}>
                    <CreditCard size={18} color={COLORS.primary} />
                  </View>
                  <Text style={styles.rowTitle}>Payment History</Text>
                </View>
                <ChevronRight size={18} color="#9CA3AF" />
              </TouchableOpacity>
              <View style={styles.divider} />
            </>
          ) : null}

          <TouchableOpacity
            style={styles.row}
            onPress={() => setSupportModalOpen(true)}
            activeOpacity={0.75}
          >
            <View style={styles.rowLeft}>
              <View style={styles.iconWrap}>
                <HelpCircle size={18} color={COLORS.primary} />
              </View>
              <Text style={styles.rowTitle}>{t.supportHelp}</Text>
            </View>
            <ChevronRight size={18} color="#9CA3AF" />
          </TouchableOpacity>
          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.row}
            onPress={() => setLegalDocModal('terms')}
            activeOpacity={0.75}
          >
            <View style={styles.rowLeft}>
              <View style={styles.iconWrap}>
                <FileText size={18} color={COLORS.primary} />
              </View>
              <Text style={styles.rowTitle}>Terms &amp; Conditions</Text>
            </View>
            <ChevronRight size={18} color="#9CA3AF" />
          </TouchableOpacity>
          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.row}
            onPress={() => setLegalDocModal('privacy')}
            activeOpacity={0.75}
          >
            <View style={styles.rowLeft}>
              <View style={styles.iconWrap}>
                <Shield size={18} color={COLORS.primary} />
              </View>
              <Text style={styles.rowTitle}>Privacy Policy</Text>
            </View>
            <ChevronRight size={18} color="#9CA3AF" />
          </TouchableOpacity>
          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.row}
            onPress={handleLogout}
            disabled={loggingOut}
            activeOpacity={0.75}
          >
            <View style={styles.rowLeft}>
              <View style={[styles.iconWrap, { backgroundColor: '#FEF2F2' }]}>
                <LogOut size={18} color="#DC2626" />
              </View>
              <Text style={[styles.rowTitle, { color: '#DC2626' }]}>
                {loggingOut ? 'Logging out...' : t.logout}
              </Text>
            </View>
            <ChevronRight size={18} color="#9CA3AF" />
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Language Modal */}
      <Modal
        visible={languageModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setLanguageModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.languageLabel}</Text>
              <TouchableOpacity onPress={() => setLanguageModalOpen(false)}>
                <X size={20} color="#111827" />
              </TouchableOpacity>
            </View>
            {(
              [
                { key: 'en', label: 'English' },
                { key: 'ta', label: 'தமிழ் (Tamil)' },
              ] as const
            ).map((opt) => (
              <TouchableOpacity
                key={opt.key}
                style={styles.modalOptionRow}
                onPress={() => {
                  onChangeLanguage(opt.key);
                  setLanguageModalOpen(false);
                }}
              >
                <Text style={styles.modalOptionText}>{opt.label}</Text>
                {language === opt.key ? (
                  <Check size={18} color={COLORS.primary} />
                ) : null}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      {/* Support Modal */}
      <Modal
        visible={supportModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setSupportModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{t.supportHelp}</Text>
              <TouchableOpacity onPress={() => setSupportModalOpen(false)}>
                <X size={20} color="#111827" />
              </TouchableOpacity>
            </View>
            <Text style={styles.inputLabel}>Subject</Text>
            <TextInput
              style={styles.modalInput}
              value={supportSubject}
              onChangeText={setSupportSubject}
              placeholder="How can we help?"
              placeholderTextColor="#9CA3AF"
            />
            <Text style={styles.inputLabel}>Details</Text>
            <TextInput
              style={[styles.modalInput, { minHeight: 80, textAlignVertical: 'top' }]}
              value={supportDesc}
              onChangeText={setSupportDesc}
              placeholder="Describe your issue..."
              placeholderTextColor="#9CA3AF"
              multiline
            />
            <TouchableOpacity
              style={styles.modalPrimaryBtn}
              onPress={() => {
                if (!supportSubject.trim() || !supportDesc.trim()) return;
                onSubmitSupport(supportSubject.trim(), supportDesc.trim());
                setSupportSubject('');
                setSupportDesc('');
                setSupportModalOpen(false);
                Alert.alert('Submitted', 'Support request submitted.');
              }}
            >
              <Text style={styles.modalPrimaryBtnText}>Submit Support Request</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Terms & Conditions / Privacy Policy Full-Page View */}
      <Modal
        visible={Boolean(legalDocModal)}
        animationType="slide"
        onRequestClose={() => setLegalDocModal(null)}
      >
        {(() => {
          const doc =
            legalDocModal === 'privacy'
              ? INFOVAULT_PRIVACY_POLICY
              : INFOVAULT_TERMS_AND_CONDITIONS;
          return (
            <View style={styles.screen}>
              <View
                style={[styles.header, { paddingTop: Math.max(insets.top, 14) }]}
              >
                <TouchableOpacity
                  onPress={() => setLegalDocModal(null)}
                  style={styles.backBtn}
                  accessibilityRole="button"
                  accessibilityLabel="Go back to Settings"
                >
                  <ArrowLeft size={20} color={COLORS.textPrimary} />
                </TouchableOpacity>
                <View style={{ flex: 1 }}>
                  <Text style={styles.headerTitle}>{doc.title}</Text>
                  <Text style={styles.headerSub} numberOfLines={1}>
                    {doc.subtitle} • Last Updated: {doc.lastUpdated}
                  </Text>
                </View>
              </View>

              <ScrollView
                contentContainerStyle={[
                  styles.scrollContent,
                  { paddingBottom: Math.max(insets.bottom, 24) + 20 },
                ]}
                showsVerticalScrollIndicator={false}
              >
                <View style={styles.legalHeroCard}>
                  <View style={styles.legalHeroIconWrap}>
                    {legalDocModal === 'privacy' ? (
                      <Shield size={20} color={COLORS.primary} />
                    ) : (
                      <FileText size={20} color={COLORS.primary} />
                    )}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.legalHeroTitle}>{doc.title}</Text>
                    <Text style={styles.legalHeroSub}>
                      {appName} • Last Updated {doc.lastUpdated}
                    </Text>
                  </View>
                </View>

                <View style={styles.legalCardList}>
                  {doc.sections.map((sec) => (
                    <View key={sec.heading} style={styles.legalSectionCard}>
                      <Text style={styles.legalHeading}>{sec.heading}</Text>
                      <Text style={styles.legalBody}>{sec.body}</Text>
                    </View>
                  ))}
                </View>
              </ScrollView>
            </View>
          );
        })()}
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F8F9FA' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingBottom: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    gap: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary },
  headerSub: { fontSize: 12.5, color: COLORS.textSecondary, marginTop: 2 },
  scrollContent: {
    padding: SPACING.md,
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#6B7280',
    letterSpacing: 0.6,
    marginTop: 16,
    marginBottom: 8,
    marginLeft: 4,
  },
  listCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
    ...SHADOWS.subtle,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 12,
  },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: { fontSize: 14.5, fontWeight: '700', color: COLORS.textPrimary },
  rowSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  divider: { height: 1, backgroundColor: '#F3F4F6', marginLeft: 62 },
  loadingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 12,
  },
  loadingText: { fontSize: 13.5, color: COLORS.textSecondary, fontWeight: '600' },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  errorText: { color: '#DC2626', fontSize: 13, flex: 1 },
  retryText: { color: COLORS.primary, fontWeight: '800', fontSize: 13 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(17,24,39,0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    gap: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  modalTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary },
  modalOptionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  modalOptionText: { fontSize: 15, fontWeight: '600', color: COLORS.textPrimary },
  inputLabel: { fontSize: 12.5, fontWeight: '700', color: '#374151', marginTop: 4 },
  modalInput: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  modalPrimaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 8,
  },
  modalPrimaryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  legalHeroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: '#FED7AA',
    padding: 14,
    marginBottom: 12,
    ...SHADOWS.subtle,
  },
  legalHeroIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  legalHeroTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  legalHeroSub: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  legalCardList: {
    gap: 10,
  },
  legalSectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 14,
    gap: 6,
    ...SHADOWS.subtle,
  },
  legalHeading: { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary },
  legalBody: { fontSize: 13, color: '#4B5563', lineHeight: 20 },
});
