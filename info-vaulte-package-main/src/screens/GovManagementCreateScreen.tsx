import React, { useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ArrowLeft, Landmark, Send } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  createCategoryProfile,
  createGovApplication,
} from '../api/categoryProfileApi';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface GovManagementCreateScreenProps {
  initialMode?: 'department' | 'application';
  onBack: () => void;
  onSaved: () => void;
}

export const GovManagementCreateScreen: React.FC<
  GovManagementCreateScreenProps
> = ({ initialMode = 'department', onBack, onSaved }) => {
  const insets = useSafeAreaInsets();
  const { customerToken } = useAuth();
  const [mode, setMode] = useState<'department' | 'application'>(initialMode);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Department fields
  const [departmentName, setDepartmentName] = useState('');
  const [officeName, setOfficeName] = useState('');
  const [departmentCategory, setDepartmentCategory] = useState('Revenue');
  const [district, setDistrict] = useState('Coimbatore');
  const [city, setCity] = useState('');
  const [officeAddress, setOfficeAddress] = useState('');
  const [officeDescription, setOfficeDescription] = useState('');
  const [officialPhone, setOfficialPhone] = useState('');
  const [officialEmail, setOfficialEmail] = useState('');
  const [officeTimings, setOfficeTimings] = useState('10:00 AM - 5:45 PM');
  const [officialWebsite, setOfficialWebsite] = useState('');
  const [mapUrl, setMapUrl] = useState('');

  // Application fields
  const [applicationName, setApplicationName] = useState('');
  const [appDeptName, setAppDeptName] = useState('');
  const [appDescription, setAppDescription] = useState('');
  const [eligibilityCriteria, setEligibilityCriteria] = useState('');
  const [requiredDocuments, setRequiredDocuments] = useState('');
  const [applicationFee, setApplicationFee] = useState('');
  const [startDate, setStartDate] = useState('');
  const [lastDate, setLastDate] = useState('');
  const [officialLink, setOfficialLink] = useState('');
  const [instructions, setInstructions] = useState('');
  const [applicationPdfUrl, setApplicationPdfUrl] = useState('');
  const [contactDetails, setContactDetails] = useState('');
  const [officialSourceUrl, setOfficialSourceUrl] = useState('');

  const handleSaveDepartment = async () => {
    setErrorMsg(null);
    if (!customerToken) {
      setErrorMsg('Please sign in to submit.');
      return;
    }
    if (!departmentName.trim() || !officeName.trim() || !district.trim()) {
      setErrorMsg('Department Name, Office Name, and District are required.');
      return;
    }
    setSaving(true);
    try {
      await createCategoryProfile(
        {
          categoryKey: 'government',
          departmentName: departmentName.trim(),
          officeName: officeName.trim(),
          departmentCategory: departmentCategory.trim(),
          district: district.trim(),
          city: city.trim() || null,
          officeAddress: officeAddress.trim() || null,
          officeDescription: officeDescription.trim() || null,
          officialPhone: officialPhone.trim() || null,
          officialEmail: officialEmail.trim() || null,
          officeTimings: officeTimings.trim() || null,
          officialWebsite: officialWebsite.trim() || null,
          mapUrl: mapUrl.trim() || null,
          submitForApproval: true,
        },
        customerToken
      );
      onSaved();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Submission failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveApplication = async () => {
    setErrorMsg(null);
    if (!customerToken) {
      setErrorMsg('Please sign in to submit.');
      return;
    }
    if (
      !applicationName.trim() ||
      !appDeptName.trim() ||
      !officialLink.trim() ||
      !officialSourceUrl.trim()
    ) {
      setErrorMsg(
        'Application Name, Department, Official Application Link, and Official Source URL are required.'
      );
      return;
    }
    setSaving(true);
    try {
      await createGovApplication(
        {
          applicationName: applicationName.trim(),
          departmentName: appDeptName.trim(),
          description: appDescription.trim(),
          eligibilityCriteria: eligibilityCriteria.trim() || null,
          requiredDocuments: requiredDocuments.trim() || null,
          applicationFee: applicationFee.trim() || null,
          startDate: startDate.trim() || null,
          lastDate: lastDate.trim() || null,
          officialLink: officialLink.trim(),
          instructions: instructions.trim() || null,
          applicationPdfUrl: applicationPdfUrl.trim() || null,
          contactDetails: contactDetails.trim() || null,
          district: district.trim() || null,
          officialSourceUrl: officialSourceUrl.trim(),
        },
        customerToken
      );
      onSaved();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Submission failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Government Portal Entry</Text>
        <View style={styles.spacer} />
      </View>

      <View style={styles.modeRow}>
        <TouchableOpacity
          style={[styles.modeTab, mode === 'department' && styles.modeTabActive]}
          onPress={() => setMode('department')}
        >
          <Text
            style={[
              styles.modeText,
              mode === 'department' && styles.modeTextActive,
            ]}
          >
            Department Profile
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.modeTab,
            mode === 'application' && styles.modeTabActive,
          ]}
          onPress={() => setMode('application')}
        >
          <Text
            style={[
              styles.modeText,
              mode === 'application' && styles.modeTextActive,
            ]}
          >
            Gov Application
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.body,
          { paddingBottom: insets.bottom + 36 },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.noticeBox}>
          <Landmark size={16} color={COLORS.primary} />
          <Text style={styles.noticeText}>
            All government submissions require admin approval before publication
            and link directly to official government portals.
          </Text>
        </View>

        {errorMsg ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        ) : null}

        {mode === 'department' ? (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Government Department Profile</Text>
            <Text style={styles.label}>Department Name *</Text>
            <TextInput
              style={styles.input}
              value={departmentName}
              onChangeText={setDepartmentName}
              placeholder="e.g. Tamil Nadu Revenue Department"
              placeholderTextColor={COLORS.textMuted}
            />
            <Text style={styles.label}>Office Name *</Text>
            <TextInput
              style={styles.input}
              value={officeName}
              onChangeText={setOfficeName}
              placeholder="e.g. District Collectorate Office"
              placeholderTextColor={COLORS.textMuted}
            />
            <Text style={styles.label}>Department Category</Text>
            <TextInput
              style={styles.input}
              value={departmentCategory}
              onChangeText={setDepartmentCategory}
              placeholder="Revenue / Municipal / Education / Police / e-Sevai"
              placeholderTextColor={COLORS.textMuted}
            />
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>District *</Text>
                <TextInput
                  style={styles.input}
                  value={district}
                  onChangeText={setDistrict}
                  placeholder="Coimbatore"
                  placeholderTextColor={COLORS.textMuted}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>City</Text>
                <TextInput
                  style={styles.input}
                  value={city}
                  onChangeText={setCity}
                  placeholder="Coimbatore"
                  placeholderTextColor={COLORS.textMuted}
                />
              </View>
            </View>
            <Text style={styles.label}>Office Address</Text>
            <TextInput
              style={styles.input}
              value={officeAddress}
              onChangeText={setOfficeAddress}
              placeholder="State Bank Road, Gopalapuram"
              placeholderTextColor={COLORS.textMuted}
            />
            <Text style={styles.label}>Office Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={officeDescription}
              onChangeText={setOfficeDescription}
              placeholder="Services handled by this office..."
              placeholderTextColor={COLORS.textMuted}
              multiline
            />
            <Text style={styles.label}>Official Phone Number</Text>
            <TextInput
              style={styles.input}
              value={officialPhone}
              onChangeText={setOfficialPhone}
              placeholder="0422-2301114"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="phone-pad"
            />
            <Text style={styles.label}>Official Email</Text>
            <TextInput
              style={styles.input}
              value={officialEmail}
              onChangeText={setOfficialEmail}
              placeholder="collrcbe@nic.in"
              placeholderTextColor={COLORS.textMuted}
              autoCapitalize="none"
            />
            <Text style={styles.label}>Office Timings</Text>
            <TextInput
              style={styles.input}
              value={officeTimings}
              onChangeText={setOfficeTimings}
              placeholder="10:00 AM - 5:45 PM"
              placeholderTextColor={COLORS.textMuted}
            />
            <Text style={styles.label}>Official Website</Text>
            <TextInput
              style={styles.input}
              value={officialWebsite}
              onChangeText={setOfficialWebsite}
              placeholder="https://coimbatore.nic.in"
              placeholderTextColor={COLORS.textMuted}
              autoCapitalize="none"
            />
            <Text style={styles.label}>Location Map URL</Text>
            <TextInput
              style={styles.input}
              value={mapUrl}
              onChangeText={setMapUrl}
              placeholder="https://maps.google.com/?q=..."
              placeholderTextColor={COLORS.textMuted}
              autoCapitalize="none"
            />

            <TouchableOpacity
              style={styles.submitBtn}
              onPress={handleSaveDepartment}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Send size={16} color="#FFFFFF" />
                  <Text style={styles.submitBtnText}>
                    Submit Department for Approval
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Publish Government Application</Text>
            <Text style={styles.label}>Application Name *</Text>
            <TextInput
              style={styles.input}
              value={applicationName}
              onChangeText={setApplicationName}
              placeholder="e.g. TNPSC Group IV Recruitment"
              placeholderTextColor={COLORS.textMuted}
            />
            <Text style={styles.label}>Department *</Text>
            <TextInput
              style={styles.input}
              value={appDeptName}
              onChangeText={setAppDeptName}
              placeholder="e.g. Tamil Nadu Public Service Commission"
              placeholderTextColor={COLORS.textMuted}
            />
            <Text style={styles.label}>District (or leave blank for Statewide)</Text>
            <TextInput
              style={styles.input}
              value={district}
              onChangeText={setDistrict}
              placeholder="Coimbatore"
              placeholderTextColor={COLORS.textMuted}
            />
            <Text style={styles.label}>Application Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={appDescription}
              onChangeText={setAppDescription}
              placeholder="Key overview of the scheme or exam..."
              placeholderTextColor={COLORS.textMuted}
              multiline
            />
            <Text style={styles.label}>Eligibility Criteria</Text>
            <TextInput
              style={styles.input}
              value={eligibilityCriteria}
              onChangeText={setEligibilityCriteria}
              placeholder="Age, qualification, income limit..."
              placeholderTextColor={COLORS.textMuted}
            />
            <Text style={styles.label}>Required Documents</Text>
            <TextInput
              style={styles.input}
              value={requiredDocuments}
              onChangeText={setRequiredDocuments}
              placeholder="Aadhaar, Community Certificate, Marksheet..."
              placeholderTextColor={COLORS.textMuted}
            />
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Application Fee</Text>
                <TextInput
                  style={styles.input}
                  value={applicationFee}
                  onChangeText={setApplicationFee}
                  placeholder="₹100 / Free"
                  placeholderTextColor={COLORS.textMuted}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Start Date</Text>
                <TextInput
                  style={styles.input}
                  value={startDate}
                  onChangeText={setStartDate}
                  placeholder="2026-12-01"
                  placeholderTextColor={COLORS.textMuted}
                />
              </View>
            </View>
            <Text style={styles.label}>Last Date</Text>
            <TextInput
              style={styles.input}
              value={lastDate}
              onChangeText={setLastDate}
              placeholder="2026-12-31"
              placeholderTextColor={COLORS.textMuted}
            />
            <Text style={styles.label}>Official Application Link *</Text>
            <TextInput
              style={styles.input}
              value={officialLink}
              onChangeText={setOfficialLink}
              placeholder="https://tn.gov.in/..."
              placeholderTextColor={COLORS.textMuted}
              autoCapitalize="none"
            />
            <Text style={styles.label}>Official Source URL *</Text>
            <TextInput
              style={styles.input}
              value={officialSourceUrl}
              onChangeText={setOfficialSourceUrl}
              placeholder="https://tn.gov.in/notification..."
              placeholderTextColor={COLORS.textMuted}
              autoCapitalize="none"
            />
            <Text style={styles.label}>Application PDF URL</Text>
            <TextInput
              style={styles.input}
              value={applicationPdfUrl}
              onChangeText={setApplicationPdfUrl}
              placeholder="https://tn.gov.in/.../form.pdf"
              placeholderTextColor={COLORS.textMuted}
              autoCapitalize="none"
            />
            <Text style={styles.label}>Application Instructions</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={instructions}
              onChangeText={setInstructions}
              placeholder="Step-by-step instructions to apply on the official portal..."
              placeholderTextColor={COLORS.textMuted}
              multiline
            />
            <Text style={styles.label}>Contact Details</Text>
            <TextInput
              style={styles.input}
              value={contactDetails}
              onChangeText={setContactDetails}
              placeholder="Helpline number / email"
              placeholderTextColor={COLORS.textMuted}
            />

            <TouchableOpacity
              style={styles.submitBtn}
              onPress={handleSaveApplication}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Send size={16} color="#FFFFFF" />
                  <Text style={styles.submitBtnText}>
                    Submit Application for Approval
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  spacer: { width: 38 },
  modeRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  modeTab: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  modeTabActive: { backgroundColor: COLORS.primary },
  modeText: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary },
  modeTextActive: { color: '#FFFFFF' },
  body: { padding: SPACING.lg, gap: SPACING.md },
  noticeBox: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
  },
  noticeText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.textPrimary,
    lineHeight: 17,
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: RADIUS.md,
    padding: SPACING.md,
  },
  errorText: { color: '#B91C1C', fontSize: 13, fontWeight: '600' },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    gap: 8,
    ...SHADOWS.subtle,
  },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.textPrimary,
    backgroundColor: COLORS.background,
  },
  textArea: { minHeight: 74, textAlignVertical: 'top' },
  row: { flexDirection: 'row', gap: SPACING.md },
  submitBtn: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 13,
  },
  submitBtnText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
});
