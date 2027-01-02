import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Calendar, Edit3, FileText, Home, MessageSquare, Phone, X } from 'lucide-react-native';
import {
  createREEnquiryApi,
  fetchMyREEnquiries,
  fetchREBusinessById,
  PropertyListingDTO,
  REBusinessDTO,
  REEnquiryDTO,
} from '../api/eventsRealEstateApi';
import { SocialPlatform } from '../components/BrandSocialIcons';
import { UniversalProfileDetailLayout } from '../components/UniversalProfileDetailLayout';
import { useAuth } from '../context/AuthContext';
import {
  CONSTRUCTION_FIELD_SCHEMAS,
  resolveConstructionGroupKey,
} from '../data/realEstateConstructionConfig';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface RealEstateDetailScreenProps {
  businessId: string;
  onBack: () => void;
  onEdit?: (businessId: string) => void;
}

export const RealEstateDetailScreen: React.FC<RealEstateDetailScreenProps> = ({
  businessId,
  onBack,
  onEdit,
}) => {
  const { user, customerToken: token } = useAuth();
  const [business, setBusiness] = useState<REBusinessDTO | null>(null);
  const [properties, setProperties] = useState<PropertyListingDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Enquiry Modal
  const [enqOpen, setEnqOpen] = useState(false);
  const [enqKind, setEnqKind] = useState<string>('property_visit');
  const [enqTitle, setEnqTitle] = useState('Schedule Property Visit');
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>('');
  const [customerName, setCustomerName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('');
  const [projectType, setProjectType] = useState('');
  const [projectLocation, setProjectLocation] = useState('');
  const [projectArea, setProjectArea] = useState('');
  const [budget, setBudget] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [enqErr, setEnqErr] = useState('');

  const [ownerEnquiries, setOwnerEnquiries] = useState<REEnquiryDTO[]>([]);

  useEffect(() => {
    let active = true;
    fetchREBusinessById(businessId)
      .then((res) => {
        if (!active) return;
        setBusiness(res.business);
        setProperties(res.properties || []);
        if (res.properties?.[0]) setSelectedPropertyId(res.properties[0].id);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load listing');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [businessId]);

  useEffect(() => {
    if (!user?.id || business?.ownerId !== user.id || !token) return;
    let active = true;
    fetchMyREEnquiries(token)
      .then((res) => {
        if (active) {
          setOwnerEnquiries((res.enquiries || []).filter((e) => e.businessId === businessId));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user?.id, business?.ownerId, token, businessId]);

  const constructionGroupKey = useMemo(
    () => resolveConstructionGroupKey(business?.subcategory),
    [business?.subcategory]
  );

  const fieldLabelMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const f of CONSTRUCTION_FIELD_SCHEMAS[constructionGroupKey] || []) {
      map[f.key] = f.label;
    }
    return map;
  }, [constructionGroupKey]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!business || error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error || 'Business not found'}</Text>
        <TouchableOpacity style={styles.backFallbackBtn} onPress={onBack}>
          <Text style={styles.backFallbackText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isOwner = Boolean(user?.id && business.ownerId === user.id);
  const specEntries = Object.entries(business.categorySpecificInformation || {}).filter(
    ([, v]) => Boolean(v && String(v).trim())
  );

  const bannerImages = Array.from(
    new Set(
      [
        ...(business.coverImage ? [business.coverImage] : []),
        ...(business.gallery || []),
        ...(business.logo && !business.coverImage && (!business.gallery || business.gallery.length === 0)
          ? [business.logo]
          : []),
      ].filter(Boolean)
    )
  );

  const socialLinks = Object.entries(business.socialMedia || {})
    .filter(([k, v]) => k !== 'other' && Boolean(v && String(v).trim()))
    .map(([platform, url]) => ({
      platform: platform.toLowerCase() as SocialPlatform,
      url: String(url),
    }));

  const openEnquiryModal = (kind: string, title: string, propId?: string) => {
    setEnqKind(kind);
    setEnqTitle(title);
    if (propId) setSelectedPropertyId(propId);
    setEnqErr('');
    setEnqOpen(true);
  };

  const submitEnquiry = async () => {
    setEnqErr('');
    if (!customerName.trim() || !mobileNumber.trim()) {
      setEnqErr('Customer Name and Mobile Number are required.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await createREEnquiryApi(
        business.id,
        {
          enquiryKind: enqKind,
          propertyId: selectedPropertyId || undefined,
          customerName: customerName.trim(),
          mobileNumber: mobileNumber.trim(),
          email: email.trim(),
          enquiryDetails: {
            preferredDate: preferredDate.trim(),
            preferredTime: preferredTime.trim(),
            projectType: projectType.trim(),
            projectLocation: projectLocation.trim(),
            projectArea: projectArea.trim(),
            budget: budget.trim(),
            message: message.trim(),
          },
        },
        token
      );
      setEnqOpen(false);
      Alert.alert('Request Sent', `Enquiry ID: ${res.enquiry.id.slice(0, 8)} • The business owner has been notified.`);
    } catch (err: unknown) {
      setEnqErr(err instanceof Error ? err.message : 'Failed to send enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <UniversalProfileDetailLayout
        targetId={business.id}
        profileType="business"
        name={business.companyName}
        categoryLabel={`${business.mainSection === 'real_estate' ? 'Real Estate' : 'Construction'} • ${business.subcategory}`}
        badgeText={business.approvalStatus === 'APPROVED' ? 'Verified Listing' : business.approvalStatus}
        bannerImages={bannerImages}
        avatarUrl={business.logo || null}
        about={business.description}
        infoRows={[
          ...(business.establishedYear ? [{ label: 'Established', value: business.establishedYear }] : []),
          ...(business.contactInformation?.contactPerson
            ? [{ label: 'Contact Person', value: business.contactInformation.contactPerson }]
            : []),
        ]}
        phone={business.contactInformation?.phone}
        whatsapp={business.contactInformation?.whatsapp || business.contactInformation?.phone}
        email={business.contactInformation?.email}
        address={[business.address, business.pinCode ? `PIN: ${business.pinCode}` : ''].filter(Boolean).join(', ')}
        locationText={[business.town, business.district].filter(Boolean).join(', ')}
        website={business.contactInformation?.website}
        socialLinks={socialLinks}
        onBack={onBack}
      >
        {/* Context-appropriate Action Buttons (NOT generic Book Now for Real Estate) */}
        <View style={styles.actionGrid}>
          {business.mainSection === 'real_estate' ? (
            <>
              <TouchableOpacity
                style={styles.primaryActionBtn}
                onPress={() => openEnquiryModal('property_visit', 'Schedule Property Visit')}
              >
                <Calendar size={16} color="#FFFFFF" />
                <Text style={styles.primaryActionText}>Schedule Property Visit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.secondaryActionBtn}
                onPress={() => openEnquiryModal('material_enquiry', 'Request More Information')}
              >
                <MessageSquare size={16} color={COLORS.primary} />
                <Text style={styles.secondaryActionText}>Request Info</Text>
              </TouchableOpacity>
            </>
          ) : constructionGroupKey === 'architecture_design' ? (
            <>
              <TouchableOpacity
                style={styles.primaryActionBtn}
                onPress={() => openEnquiryModal('architecture_consultation', 'Book Consultation')}
              >
                <Calendar size={16} color="#FFFFFF" />
                <Text style={styles.primaryActionText}>Book Consultation</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.secondaryActionBtn}
                onPress={() => openEnquiryModal('construction_quotation', 'Request Design Quotation')}
              >
                <FileText size={16} color={COLORS.primary} />
                <Text style={styles.secondaryActionText}>Design Quotation</Text>
              </TouchableOpacity>
            </>
          ) : constructionGroupKey === 'building_materials' ? (
            <>
              <TouchableOpacity
                style={styles.primaryActionBtn}
                onPress={() => openEnquiryModal('material_enquiry', 'Send Enquiry & Request Price')}
              >
                <FileText size={16} color="#FFFFFF" />
                <Text style={styles.primaryActionText}>Send Enquiry / Request Price</Text>
              </TouchableOpacity>
              {business.contactInformation?.phone ? (
                <TouchableOpacity
                  style={styles.secondaryActionBtn}
                  onPress={() => Linking.openURL(`tel:${business.contactInformation.phone}`).catch(() => {})}
                >
                  <Phone size={16} color={COLORS.primary} />
                  <Text style={styles.secondaryActionText}>Contact Supplier</Text>
                </TouchableOpacity>
              ) : null}
            </>
          ) : (
            <>
              <TouchableOpacity
                style={styles.primaryActionBtn}
                onPress={() => openEnquiryModal('construction_quotation', 'Get Quotation')}
              >
                <FileText size={16} color="#FFFFFF" />
                <Text style={styles.primaryActionText}>Get Quotation</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.secondaryActionBtn}
                onPress={() => openEnquiryModal('property_visit', 'Request Site Visit')}
              >
                <Calendar size={16} color={COLORS.primary} />
                <Text style={styles.secondaryActionText}>Request Site Visit</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        {isOwner && onEdit ? (
          <TouchableOpacity style={styles.secondaryActionBtn} onPress={() => onEdit(business.id)}>
            <Edit3 size={16} color={COLORS.primary} />
            <Text style={styles.secondaryActionText}>Edit Business Listing</Text>
          </TouchableOpacity>
        ) : null}

        {/* Separate Property Listings for Real Estate */}
        {properties.length > 0 ? (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Property Listings ({properties.length})</Text>
            {properties.map((p) => {
              const details = p.propertyDetails || {};
              return (
                <View key={p.id} style={styles.propCard}>
                  <Text style={styles.propTitle}>{p.propertyTitle}</Text>
                  <Text style={styles.propMeta}>
                    {p.propertyType} • {p.listingCategory} • ₹{p.priceInr.toLocaleString('en-IN')}
                  </Text>
                  <Text style={styles.propMeta}>{p.town}{p.address ? ` • ${p.address}` : ''}</Text>
                  {p.description ? <Text style={styles.bodyText}>{p.description}</Text> : null}
                  {details.landArea || details.builtUpArea ? (
                    <Text style={styles.propMeta}>
                      Area: {String(details.landArea || details.builtUpArea)} {String(details.measurementUnit || '')}
                      {details.facingDirection ? ` • Facing: ${String(details.facingDirection)}` : ''}
                    </Text>
                  ) : null}
                  {p.images && p.images.length > 0 ? (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginTop: 6 }}>
                      {p.images.map((img, i) => (
                        <Image key={i} source={{ uri: img }} style={styles.propImg} />
                      ))}
                    </ScrollView>
                  ) : null}
                  <TouchableOpacity
                    style={styles.visitPropBtn}
                    onPress={() => openEnquiryModal('property_visit', `Schedule Visit: ${p.propertyTitle}`, p.id)}
                  >
                    <Home size={14} color={COLORS.primary} />
                    <Text style={styles.visitPropText}>Schedule Property Visit</Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        ) : null}

        {business.services.length > 0 ? (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Services Offered</Text>
            <View style={styles.chipWrap}>
              {business.services.map((s, i) => (
                <View key={i} style={styles.pill}><Text style={styles.pillText}>{s}</Text></View>
              ))}
            </View>
          </View>
        ) : null}

        {business.projects.length > 0 ? (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Project Portfolio</Text>
            <View style={styles.chipWrap}>
              {business.projects.map((p, i) => (
                <View key={i} style={styles.pill}><Text style={styles.pillText}>{p}</Text></View>
              ))}
            </View>
          </View>
        ) : null}

        {specEntries.length > 0 ? (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>{business.subcategory} Details</Text>
            {specEntries.map(([k, v]) => (
              <View key={k} style={styles.kvRow}>
                <Text style={styles.kvLabel}>{fieldLabelMap[k] || k}</Text>
                <Text style={styles.kvValue}>{v}</Text>
              </View>
            ))}
          </View>
        ) : null}

        {business.gallery.length > 0 ? (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Gallery</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
              {business.gallery.map((img, idx) => (
                <Image key={idx} source={{ uri: img }} style={styles.galleryImg} />
              ))}
            </ScrollView>
          </View>
        ) : null}

        {isOwner ? (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Customer Enquiries ({ownerEnquiries.length})</Text>
            {ownerEnquiries.length === 0 ? (
              <Text style={styles.bodyText}>No enquiries yet.</Text>
            ) : (
              ownerEnquiries.map((e) => (
                <View key={e.id} style={styles.propCard}>
                  <Text style={styles.propTitle}>{e.customerInformation.customerName} ({e.customerInformation.mobileNumber})</Text>
                  <Text style={styles.propMeta}>{e.enquiryKind.replace(/_/g, ' ')} • {e.enquiryStatus}</Text>
                </View>
              ))
            )}
          </View>
        ) : null}
      </UniversalProfileDetailLayout>

      <Modal visible={enqOpen} animationType="slide" transparent onRequestClose={() => setEnqOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{enqTitle}</Text>
              <TouchableOpacity onPress={() => setEnqOpen(false)}><X size={20} color={COLORS.textPrimary} /></TouchableOpacity>
            </View>
            <ScrollView keyboardShouldPersistTaps="handled">
              {enqErr ? <Text style={styles.modalError}>{enqErr}</Text> : null}
              <Text style={styles.label}>Customer Name *</Text>
              <TextInput style={styles.input} value={customerName} onChangeText={setCustomerName} placeholder="Full name" placeholderTextColor={COLORS.textMuted} />
              <Text style={styles.label}>Mobile Number *</Text>
              <TextInput style={styles.input} value={mobileNumber} onChangeText={setMobileNumber} placeholder="Phone" keyboardType="phone-pad" placeholderTextColor={COLORS.textMuted} />
              <Text style={styles.label}>Email (optional)</Text>
              <TextInput style={styles.input} value={email} onChangeText={setEmail} placeholder="Email" autoCapitalize="none" placeholderTextColor={COLORS.textMuted} />

              {enqKind === 'property_visit' ? (
                <View style={styles.row2}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>Preferred Date</Text>
                    <TextInput style={styles.input} value={preferredDate} onChangeText={setPreferredDate} placeholder="YYYY-MM-DD" placeholderTextColor={COLORS.textMuted} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>Preferred Time</Text>
                    <TextInput style={styles.input} value={preferredTime} onChangeText={setPreferredTime} placeholder="10:30 AM" placeholderTextColor={COLORS.textMuted} />
                  </View>
                </View>
              ) : (
                <>
                  <Text style={styles.label}>Project / Requirement Type</Text>
                  <TextInput style={styles.input} value={projectType} onChangeText={setProjectType} placeholder="House Construction / 3D Design / Materials" placeholderTextColor={COLORS.textMuted} />
                  <View style={styles.row2}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.label}>Project Location</Text>
                      <TextInput style={styles.input} value={projectLocation} onChangeText={setProjectLocation} placeholder="Town / Area" placeholderTextColor={COLORS.textMuted} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.label}>Approx. Area</Text>
                      <TextInput style={styles.input} value={projectArea} onChangeText={setProjectArea} placeholder="e.g., 1500 sq.ft" placeholderTextColor={COLORS.textMuted} />
                    </View>
                  </View>
                  <Text style={styles.label}>Budget (optional)</Text>
                  <TextInput style={styles.input} value={budget} onChangeText={setBudget} placeholder="Estimated budget" placeholderTextColor={COLORS.textMuted} />
                </>
              )}

              <Text style={styles.label}>Additional Message / Project Description</Text>
              <TextInput style={styles.input} value={message} onChangeText={setMessage} placeholder="Write your requirements..." multiline placeholderTextColor={COLORS.textMuted} />

              <TouchableOpacity style={[styles.primaryActionBtn, submitting && { opacity: 0.65 }]} disabled={submitting} onPress={submitEnquiry}>
                {submitting ? <ActivityIndicator size="small" color="#FFFFFF" /> : <Text style={styles.primaryActionText}>Submit Request</Text>}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: COLORS.background },
  errorText: { fontSize: 15, color: COLORS.textSecondary, marginBottom: 12 },
  backFallbackBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 18, paddingVertical: 10, borderRadius: RADIUS.pill },
  backFallbackText: { color: '#FFFFFF', fontWeight: '700' },
  actionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  primaryActionBtn: { flex: 1, minWidth: 160, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: COLORS.primary, paddingVertical: 12, paddingHorizontal: 12, borderRadius: RADIUS.md },
  primaryActionText: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '800' },
  secondaryActionBtn: { flex: 1, minWidth: 140, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: COLORS.primaryLight, paddingVertical: 11, paddingHorizontal: 12, borderRadius: RADIUS.md },
  secondaryActionText: { color: COLORS.primary, fontSize: 13, fontWeight: '800' },
  sectionCard: { backgroundColor: COLORS.surface, borderRadius: RADIUS.lg, padding: SPACING.md, borderWidth: 1, borderColor: COLORS.border, ...SHADOWS.subtle, gap: 8 },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary },
  propCard: { backgroundColor: COLORS.background, borderRadius: RADIUS.md, padding: 12, gap: 4 },
  propTitle: { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary },
  propMeta: { fontSize: 12, color: COLORS.textSecondary },
  propImg: { width: 120, height: 84, borderRadius: 8 },
  visitPropBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: COLORS.primaryLight, paddingVertical: 8, borderRadius: RADIUS.md, marginTop: 6 },
  visitPropText: { fontSize: 12.5, fontWeight: '800', color: COLORS.primary },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  pill: { backgroundColor: COLORS.primaryLight, paddingHorizontal: 10, paddingVertical: 5, borderRadius: RADIUS.pill },
  pillText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  kvRow: { paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: COLORS.background },
  kvLabel: { fontSize: 11.5, fontWeight: '700', color: COLORS.textMuted },
  kvValue: { fontSize: 13.5, fontWeight: '600', color: COLORS.textPrimary, marginTop: 2 },
  galleryImg: { width: 170, height: 118, borderRadius: RADIUS.md },
  bodyText: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 19 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: COLORS.surface, borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: SPACING.md, maxHeight: '88%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  modalTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary, flex: 1 },
  modalError: { backgroundColor: '#FEF2F2', color: '#B91C1C', padding: 10, borderRadius: RADIUS.md, marginBottom: 10, fontSize: 12.5, fontWeight: '600' },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 4, marginTop: 6 },
  input: { backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 10, paddingVertical: 9, fontSize: 13.5, color: COLORS.textPrimary, marginBottom: 8 },
  row2: { flexDirection: 'row', gap: 8 },
});
