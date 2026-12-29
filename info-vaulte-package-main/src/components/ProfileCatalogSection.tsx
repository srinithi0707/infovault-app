import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Linking,
  Modal,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {
  Award,
  Briefcase,
  Edit3,
  ImagePlus,
  MessageCircle,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react-native';
import {
  BusinessProductDTO,
  BusinessServiceItemDTO,
  CareerAchievementDTO,
  createBusinessProductApi,
  createBusinessServiceApi,
  createCareerAchievementApi,
  deleteBusinessProductApi,
  deleteBusinessServiceApi,
  deleteCareerAchievementApi,
  listBusinessProductsApi,
  listBusinessServicesApi,
  listCareerAchievementsApi,
  updateBusinessProductApi,
  updateBusinessServiceApi,
  updateCareerAchievementApi,
  uploadImageApi,
} from '../api/backendApi';
import { COLORS, RADIUS, SHADOWS } from '../theme/theme';

const MAX_ITEMS = 5;

export type CatalogMode = 'products' | 'services' | 'achievements';

interface ProfileCatalogSectionProps {
  mode: CatalogMode;
  profileId: string;
  isOwner: boolean;
  accessToken: string | null;
  whatsappNumber?: string | null;
}

function formatPriceInr(paise: number): string {
  const val = paise / 100;
  return val % 1 === 0 ? String(val) : val.toFixed(2);
}

function openWhatsAppMessage(phoneRaw: string | null | undefined, message: string) {
  const digits = (phoneRaw || '').replace(/[^\d]/g, '');
  if (!digits) {
    Alert.alert('WhatsApp Unavailable', 'No WhatsApp number is registered for this listing.');
    return;
  }
  const formatted = digits.length === 10 ? `91${digits}` : digits;
  const url = `https://wa.me/${formatted}?text=${encodeURIComponent(message)}`;
  Linking.openURL(url).catch(() => {
    Alert.alert('Error', 'Unable to open WhatsApp on this device.');
  });
}

export const ProfileCatalogSection: React.FC<ProfileCatalogSectionProps> = ({
  mode,
  profileId,
  isOwner,
  accessToken,
  whatsappNumber,
}) => {
  const { width } = useWindowDimensions();
  const [products, setProducts] = useState<BusinessProductDTO[]>([]);
  const [services, setServices] = useState<BusinessServiceItemDTO[]>([]);
  const [achievements, setAchievements] = useState<CareerAchievementDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [purchasingProduct, setPurchasingProduct] = useState<BusinessProductDTO | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [titleInput, setTitleInput] = useState('');
  const [priceInput, setPriceInput] = useState('');
  const [isStartingPrice, setIsStartingPrice] = useState(false);
  const [descInput, setDescInput] = useState('');
  const [dateInput, setDateInput] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const loadItems = useCallback(async () => {
    if (!profileId) return;
    setLoading(true);
    try {
      if (mode === 'products') {
        const res = await listBusinessProductsApi(profileId);
        setProducts(res.products || []);
      } else if (mode === 'services') {
        const res = await listBusinessServicesApi(profileId);
        setServices(res.services || []);
      } else {
        const res = await listCareerAchievementsApi(profileId);
        setAchievements(res.achievements || []);
      }
    } catch {
      // keep empty list on transient errors
    } finally {
      setLoading(false);
    }
  }, [mode, profileId]);

  useEffect(() => {
    let active = true;
    if (!profileId) return;
    const job =
      mode === 'products'
        ? listBusinessProductsApi(profileId).then((res) => {
            if (active) setProducts(res.products || []);
          })
        : mode === 'services'
          ? listBusinessServicesApi(profileId).then((res) => {
              if (active) setServices(res.services || []);
            })
          : listCareerAchievementsApi(profileId).then((res) => {
              if (active) setAchievements(res.achievements || []);
            });
    job
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [mode, profileId]);

  const currentCount =
    mode === 'products'
      ? products.length
      : mode === 'services'
        ? services.length
        : achievements.length;

  const sectionTitle =
    mode === 'products'
      ? 'Products & Services'
      : mode === 'services'
        ? 'Services Offered'
        : 'Achievements';

  const openAdd = () => {
    if (currentCount >= MAX_ITEMS) {
      Alert.alert('Limit Reached', `Maximum ${MAX_ITEMS} ${sectionTitle.toLowerCase()} allowed.`);
      return;
    }
    setEditingId(null);
    setTitleInput('');
    setPriceInput('');
    setIsStartingPrice(false);
    setDescInput('');
    setDateInput('');
    setImageUrl(null);
    setErr('');
    setModalOpen(true);
  };

  const openEditProduct = (p: BusinessProductDTO) => {
    setEditingId(p.id);
    setTitleInput(p.name);
    setPriceInput(formatPriceInr(p.pricePaise));
    setDescInput(p.description || '');
    setImageUrl(p.imageUrl || null);
    setErr('');
    setModalOpen(true);
  };

  const openEditService = (s: BusinessServiceItemDTO) => {
    setEditingId(s.id);
    setTitleInput(s.name);
    setPriceInput(formatPriceInr(s.pricePaise));
    setIsStartingPrice(Boolean(s.isStartingPrice));
    setImageUrl(s.imageUrl || null);
    setErr('');
    setModalOpen(true);
  };

  const openEditAchievement = (a: CareerAchievementDTO) => {
    setEditingId(a.id);
    setTitleInput(a.title);
    setDescInput(a.description || '');
    setDateInput(a.achievedDate || '');
    setImageUrl(a.imageUrl || null);
    setErr('');
    setModalOpen(true);
  };

  const handlePickImage = async () => {
    if (!accessToken) {
      setErr('Please sign in to upload an image.');
      return;
    }
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.8,
        base64: true,
      });
      if (res.canceled || !res.assets?.[0]) return;
      const asset = res.assets[0];
      setUploading(true);
      setErr('');
      const uploaded = await uploadImageApi(
        {
          uri: asset.uri,
          base64: asset.base64,
          fileName: asset.fileName,
          mimeType: asset.mimeType,
        },
        mode === 'achievements' ? 'portfolio-profiles' : 'business-profiles',
        accessToken
      );
      setImageUrl(uploaded.url);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Unable to upload image.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    if (!accessToken) return;
    setErr('');
    if (titleInput.trim().length < 2) {
      setErr(mode === 'achievements' ? 'Achievement title is required.' : 'Name is required.');
      return;
    }
    const parsedPrice = Number(priceInput.replace(/[^0-9.]/g, ''));
    if (mode !== 'achievements' && (!Number.isFinite(parsedPrice) || parsedPrice < 0 || !priceInput.trim())) {
      setErr('Please enter a valid price.');
      return;
    }

    setSaving(true);
    try {
      if (mode === 'products') {
        if (editingId) {
          await updateBusinessProductApi(
            profileId,
            editingId,
            {
              name: titleInput.trim(),
              priceInr: parsedPrice,
              description: descInput.trim() || null,
              imageUrl,
            },
            accessToken
          );
        } else {
          await createBusinessProductApi(
            profileId,
            {
              name: titleInput.trim(),
              priceInr: parsedPrice,
              description: descInput.trim() || null,
              imageUrl,
            },
            accessToken
          );
        }
      } else if (mode === 'services') {
        if (editingId) {
          await updateBusinessServiceApi(
            profileId,
            editingId,
            {
              name: titleInput.trim(),
              priceInr: parsedPrice,
              isStartingPrice,
              imageUrl,
            },
            accessToken
          );
        } else {
          await createBusinessServiceApi(
            profileId,
            {
              name: titleInput.trim(),
              priceInr: parsedPrice,
              isStartingPrice,
              imageUrl,
            },
            accessToken
          );
        }
      } else {
        if (editingId) {
          await updateCareerAchievementApi(
            profileId,
            editingId,
            {
              title: titleInput.trim(),
              description: descInput.trim() || null,
              achievedDate: dateInput.trim() || null,
              imageUrl,
            },
            accessToken
          );
        } else {
          await createCareerAchievementApi(
            profileId,
            {
              title: titleInput.trim(),
              description: descInput.trim() || null,
              achievedDate: dateInput.trim() || null,
              imageUrl,
            },
            accessToken
          );
        }
      }
      setModalOpen(false);
      await loadItems();
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Unable to save item.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (itemId: string) => {
    if (!accessToken) return;
    Alert.alert('Delete Item', 'Are you sure you want to remove this entry?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            if (mode === 'products') {
              await deleteBusinessProductApi(profileId, itemId, accessToken);
            } else if (mode === 'services') {
              await deleteBusinessServiceApi(profileId, itemId, accessToken);
            } else {
              await deleteCareerAchievementApi(profileId, itemId, accessToken);
            }
            await loadItems();
          } catch (e) {
            Alert.alert('Error', e instanceof Error ? e.message : 'Unable to delete.');
          }
        },
      },
    ]);
  };

  if (!isOwner && !loading && currentCount === 0) {
    return null;
  }

  return (
    <View style={styles.sectionCard}>
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          {mode === 'products' ? (
            <ShoppingBag size={18} color={COLORS.primary} />
          ) : mode === 'services' ? (
            <Briefcase size={18} color={COLORS.primary} />
          ) : (
            <Award size={18} color={COLORS.primary} />
          )}
          <Text style={styles.title}>
            {sectionTitle} ({currentCount}/{MAX_ITEMS})
          </Text>
        </View>
        {isOwner && currentCount < MAX_ITEMS ? (
          <TouchableOpacity style={styles.addBtn} onPress={openAdd}>
            <Plus size={14} color="#FFFFFF" />
            <Text style={styles.addBtnText}>Add</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {loading ? (
        <ActivityIndicator size="small" color={COLORS.primary} style={{ marginVertical: 12 }} />
      ) : currentCount === 0 ? (
        <Text style={styles.emptyText}>
          {isOwner
            ? `No ${sectionTitle.toLowerCase()} added yet. You can add up to ${MAX_ITEMS}.`
            : `No ${sectionTitle.toLowerCase()} added yet.`}
        </Text>
      ) : mode === 'products' ? (
        <View style={styles.productsGrid}>
          {products.map((p) => {
            const priceLabel = formatPriceInr(p.pricePaise);
            const cardWidth = width >= 720 ? '31.8%' : width >= 350 ? '48%' : '100%';
            return (
              <View key={p.id} style={[styles.productGridCard, { width: cardWidth }]}>
                {p.imageUrl ? (
                  <Image source={{ uri: p.imageUrl }} style={styles.productTopImg} resizeMode="cover" />
                ) : (
                  <View style={styles.productTopFallback}>
                    <ShoppingBag size={26} color={COLORS.primary} />
                  </View>
                )}
                <View style={styles.productGridBody}>
                  <Text style={styles.itemName} numberOfLines={2}>
                    {p.name}
                  </Text>
                  <Text style={styles.itemPrice}>₹{priceLabel}</Text>
                  {p.description ? (
                    <Text style={styles.productDesc} numberOfLines={2}>
                      {p.description}
                    </Text>
                  ) : null}
                  <TouchableOpacity
                    style={styles.purchaseBtn}
                    onPress={() => setPurchasingProduct(p)}
                    activeOpacity={0.85}
                  >
                    <ShoppingBag size={13} color="#FFFFFF" />
                    <Text style={styles.waActionText}>Purchase</Text>
                  </TouchableOpacity>
                  {isOwner ? (
                    <View style={styles.productOwnerRow}>
                      <TouchableOpacity onPress={() => openEditProduct(p)} style={styles.iconBtn}>
                        <Edit3 size={14} color={COLORS.primary} />
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => handleDelete(p.id)} style={styles.iconBtn}>
                        <Trash2 size={14} color="#DC2626" />
                      </TouchableOpacity>
                    </View>
                  ) : null}
                </View>
              </View>
            );
          })}
        </View>
      ) : mode === 'services' ? (
        <View style={styles.listGap}>
          {services.map((s) => {
            const priceLabel = formatPriceInr(s.pricePaise);
            return (
              <View key={s.id} style={styles.itemCard}>
                {s.imageUrl ? (
                  <Image source={{ uri: s.imageUrl }} style={styles.itemImg} resizeMode="cover" />
                ) : (
                  <View style={styles.itemImgFallback}>
                    <Briefcase size={20} color={COLORS.primary} />
                  </View>
                )}
                <View style={styles.itemBody}>
                  <Text style={styles.itemName} numberOfLines={2}>
                    {s.name}
                  </Text>
                  <Text style={styles.itemPrice}>
                    {s.isStartingPrice ? `Starting at ₹${priceLabel}` : `₹${priceLabel}`}
                  </Text>
                </View>
                <View style={styles.itemActions}>
                  <TouchableOpacity
                    style={styles.waActionBtn}
                    onPress={() =>
                      openWhatsAppMessage(
                        whatsappNumber,
                        `Hello, I am interested in your service.\n\nService Name: ${s.name}\nPrice: ₹${priceLabel}${s.isStartingPrice ? ' (Starting Price)' : ''}`
                      )
                    }
                  >
                    <MessageCircle size={14} color="#FFFFFF" />
                    <Text style={styles.waActionText}>Enquire</Text>
                  </TouchableOpacity>
                  {isOwner ? (
                    <View style={styles.ownerBtns}>
                      <TouchableOpacity onPress={() => openEditService(s)} style={styles.iconBtn}>
                        <Edit3 size={14} color={COLORS.primary} />
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => handleDelete(s.id)} style={styles.iconBtn}>
                        <Trash2 size={14} color="#DC2626" />
                      </TouchableOpacity>
                    </View>
                  ) : null}
                </View>
              </View>
            );
          })}
        </View>
      ) : (
        <View style={styles.listGap}>
          {achievements.map((a) => (
            <View key={a.id} style={styles.achCard}>
              {a.imageUrl ? (
                <Image source={{ uri: a.imageUrl }} style={styles.achImg} resizeMode="cover" />
              ) : null}
              <View style={styles.achBody}>
                <View style={styles.achHeader}>
                  <Text style={styles.itemName}>{a.title}</Text>
                  {isOwner ? (
                    <View style={styles.ownerBtns}>
                      <TouchableOpacity onPress={() => openEditAchievement(a)} style={styles.iconBtn}>
                        <Edit3 size={14} color={COLORS.primary} />
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => handleDelete(a.id)} style={styles.iconBtn}>
                        <Trash2 size={14} color="#DC2626" />
                      </TouchableOpacity>
                    </View>
                  ) : null}
                </View>
                {a.achievedDate ? (
                  <Text style={styles.achDate}>{a.achievedDate}</Text>
                ) : null}
                {a.description ? (
                  <Text style={styles.achDesc}>{a.description}</Text>
                ) : null}
              </View>
            </View>
          ))}
        </View>
      )}

      <Modal visible={modalOpen} transparent animationType="slide" onRequestClose={() => setModalOpen(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingId ? `Edit ${sectionTitle.slice(0, -1)}` : `Add ${sectionTitle.slice(0, -1)}`}
              </Text>
              <TouchableOpacity onPress={() => setModalOpen(false)}>
                <X size={20} color="#4B5563" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={styles.imgPicker} onPress={handlePickImage} disabled={uploading}>
              {imageUrl ? (
                <Image source={{ uri: imageUrl }} style={styles.pickedImg} resizeMode="cover" />
              ) : uploading ? (
                <ActivityIndicator size="small" color={COLORS.primary} />
              ) : (
                <View style={{ alignItems: 'center', gap: 4 }}>
                  <ImagePlus size={22} color={COLORS.primary} />
                  <Text style={styles.imgPickerText}>Upload Image</Text>
                </View>
              )}
            </TouchableOpacity>

            <Text style={styles.label}>
              {mode === 'achievements' ? 'Achievement Title *' : mode === 'products' ? 'Product Name *' : 'Service Name *'}
            </Text>
            <TextInput
              style={styles.input}
              value={titleInput}
              onChangeText={setTitleInput}
              placeholder={mode === 'achievements' ? 'e.g. State Hackathon Winner' : 'Enter name'}
              placeholderTextColor="#9CA3AF"
            />

            {mode !== 'achievements' ? (
              <>
                <Text style={styles.label}>Price (₹) *</Text>
                <TextInput
                  style={styles.input}
                  value={priceInput}
                  onChangeText={setPriceInput}
                  placeholder="e.g. 499"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="numeric"
                />
                {mode === 'products' ? (
                  <>
                    <Text style={styles.label}>Short Description</Text>
                    <TextInput
                      style={[styles.input, { minHeight: 68, textAlignVertical: 'top' }]}
                      value={descInput}
                      onChangeText={setDescInput}
                      placeholder="Brief description of the product..."
                      placeholderTextColor="#9CA3AF"
                      multiline
                    />
                  </>
                ) : null}
                {mode === 'services' ? (
                  <View style={styles.switchRow}>
                    <Text style={styles.label}>Starting Price?</Text>
                    <Switch
                      value={isStartingPrice}
                      onValueChange={setIsStartingPrice}
                      trackColor={{ false: '#D1D5DB', true: '#FDBA74' }}
                      thumbColor={isStartingPrice ? COLORS.primary : '#F3F4F6'}
                    />
                  </View>
                ) : null}
              </>
            ) : (
              <>
                <Text style={styles.label}>Date (Optional)</Text>
                <TextInput
                  style={styles.input}
                  value={dateInput}
                  onChangeText={setDateInput}
                  placeholder="e.g. March 2026"
                  placeholderTextColor="#9CA3AF"
                />
                <Text style={styles.label}>Description</Text>
                <TextInput
                  style={[styles.input, { minHeight: 72, textAlignVertical: 'top' }]}
                  value={descInput}
                  onChangeText={setDescInput}
                  placeholder="Describe your achievement..."
                  placeholderTextColor="#9CA3AF"
                  multiline
                />
              </>
            )}

            {err ? <Text style={styles.errText}>{err}</Text> : null}

            <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={saving}>
              {saving ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.saveBtnText}>Save</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      {/* Purchase Initiation Modal (no fake payment confirmation) */}
      <Modal
        visible={Boolean(purchasingProduct)}
        transparent
        animationType="slide"
        onRequestClose={() => setPurchasingProduct(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Purchase Product</Text>
              <TouchableOpacity onPress={() => setPurchasingProduct(null)}>
                <X size={20} color="#4B5563" />
              </TouchableOpacity>
            </View>
            {purchasingProduct ? (
              <>
                {purchasingProduct.imageUrl ? (
                  <Image
                    source={{ uri: purchasingProduct.imageUrl }}
                    style={styles.pickedImg}
                    resizeMode="cover"
                  />
                ) : null}
                <Text style={styles.itemName}>{purchasingProduct.name}</Text>
                <Text style={styles.itemPrice}>
                  ₹{formatPriceInr(purchasingProduct.pricePaise)}
                </Text>
                {purchasingProduct.description ? (
                  <Text style={styles.achDesc}>{purchasingProduct.description}</Text>
                ) : null}
                <Text style={styles.purchaseHint}>
                  Confirm your order request directly with the seller. Payment is arranged with the business upon order confirmation.
                </Text>
                <TouchableOpacity
                  style={styles.saveBtn}
                  onPress={() => {
                    const p = purchasingProduct;
                    const priceLabel = formatPriceInr(p.pricePaise);
                    setPurchasingProduct(null);
                    openWhatsAppMessage(
                      whatsappNumber,
                      `Hello, I would like to purchase:\n\nProduct: ${p.name}\nPrice: ₹${priceLabel}${p.description ? `\nDetails: ${p.description}` : ''}`
                    );
                  }}
                >
                  <Text style={styles.saveBtnText}>Confirm Order via WhatsApp</Text>
                </TouchableOpacity>
              </>
            ) : null}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 12,
    ...SHADOWS.subtle,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  title: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  addBtnText: { fontSize: 12.5, fontWeight: '800', color: '#FFFFFF' },
  emptyText: { fontSize: 13, color: COLORS.textSecondary },
  listGap: { gap: 10 },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  productGridCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  productTopImg: {
    width: '100%',
    height: 112,
    backgroundColor: '#E5E7EB',
  },
  productTopFallback: {
    width: '100%',
    height: 112,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  productGridBody: {
    padding: 10,
    gap: 5,
  },
  productDesc: {
    fontSize: 12,
    color: '#4B5563',
    lineHeight: 16,
  },
  purchaseBtn: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingVertical: 8,
    borderRadius: 9,
  },
  productOwnerRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 6,
    marginTop: 2,
  },
  purchaseHint: {
    fontSize: 12.5,
    color: '#4B5563',
    lineHeight: 18,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  itemImg: { width: 58, height: 58, borderRadius: 10, backgroundColor: '#E5E7EB' },
  itemImgFallback: {
    width: 58,
    height: 58,
    borderRadius: 10,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemBody: { flex: 1, minWidth: 0, gap: 3 },
  itemName: { fontSize: 14, fontWeight: '800', color: '#111827' },
  itemPrice: { fontSize: 13.5, fontWeight: '800', color: COLORS.primary },
  itemActions: { alignItems: 'flex-end', gap: 6 },
  waActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#25D366',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  waActionText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '800' },
  ownerBtns: { flexDirection: 'row', gap: 8 },
  iconBtn: { padding: 4 },
  achCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  achImg: { width: '100%', height: 150 },
  achBody: { padding: 12, gap: 4 },
  achHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  achDate: { fontSize: 11.5, fontWeight: '700', color: COLORS.primary },
  achDesc: { fontSize: 13, color: '#4B5563', lineHeight: 18 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(17,24,39,0.5)', justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    gap: 10,
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle: { fontSize: 17, fontWeight: '800', color: '#111827' },
  imgPicker: {
    height: 110,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#FDBA74',
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  pickedImg: { width: '100%', height: '100%' },
  imgPickerText: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  label: { fontSize: 12.5, fontWeight: '700', color: '#374151' },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
    color: '#111827',
  },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  errText: { fontSize: 12.5, fontWeight: '600', color: '#DC2626' },
  saveBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 4,
  },
  saveBtnText: { color: '#FFFFFF', fontSize: 14.5, fontWeight: '800' },
});
