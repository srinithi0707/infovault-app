import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import {
  Edit3,
  ImagePlus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react-native';
import { uploadImageApi } from '../api/backendApi';
import { COLORS, RADIUS, SPACING } from '../theme/theme';

export const MAX_BUSINESS_PRODUCTS = 5;

export function isTaxiOrTransportCategory(
  ...parts: (string | null | undefined)[]
): boolean {
  const combined = parts
    .map((p) => String(p || '').trim().toLowerCase())
    .join(' ');
  return (
    combined.includes('transport') ||
    combined.includes('taxi') ||
    combined.includes('travels') ||
    combined.includes('tourist_bus')
  );
}

export interface DraftProductItem {
  id: string;
  name: string;
  priceInr: string;
  description: string;
  imageUrl?: string;
}

interface ProductsEditorProps {
  value: DraftProductItem[];
  onChange: (next: DraftProductItem[]) => void;
  accessToken: string | null;
}

export const ProductsEditor: React.FC<ProductsEditorProps> = ({
  value,
  onChange,
  accessToken,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [priceInr, setPriceInr] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState('');

  const openAdd = () => {
    if (value.length >= MAX_BUSINESS_PRODUCTS) {
      Alert.alert(
        'Product Limit Reached',
        `You can add up to ${MAX_BUSINESS_PRODUCTS} products per business profile.`
      );
      return;
    }
    setEditingId(null);
    setName('');
    setPriceInr('');
    setDescription('');
    setImageUrl(undefined);
    setErr('');
    setModalOpen(true);
  };

  const openEdit = (item: DraftProductItem) => {
    setEditingId(item.id);
    setName(item.name);
    setPriceInr(item.priceInr);
    setDescription(item.description);
    setImageUrl(item.imageUrl);
    setErr('');
    setModalOpen(true);
  };

  const handlePickImage = async () => {
    if (!accessToken) {
      setErr('Please sign in to upload a product image.');
      return;
    }
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        setErr('Photo library permission is required to upload product images.');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.85,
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
        'business-profiles',
        accessToken
      );
      setImageUrl(uploaded.url);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Unable to upload product image.');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = () => {
    const trimmedName = name.trim();
    const parsedPrice = Number(priceInr.trim());
    const trimmedDesc = description.trim();
    if (!trimmedName) {
      setErr('Product name is required.');
      return;
    }
    if (!priceInr.trim() || !Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setErr('Enter a valid product price in ₹.');
      return;
    }

    const nextItem: DraftProductItem = {
      id: editingId || `prod_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: trimmedName,
      priceInr: String(parsedPrice),
      description: trimmedDesc,
      imageUrl,
    };

    if (editingId) {
      onChange(value.map((p) => (p.id === editingId ? nextItem : p)));
    } else {
      onChange([...value, nextItem]);
    }
    setModalOpen(false);
  };

  const handleDelete = (id: string) => {
    onChange(value.filter((p) => p.id !== id));
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <ShoppingBag size={18} color={COLORS.primary} />
          <Text style={styles.sectionTitle}>
            Products ({value.length}/{MAX_BUSINESS_PRODUCTS})
          </Text>
        </View>
        {value.length < MAX_BUSINESS_PRODUCTS ? (
          <TouchableOpacity style={styles.addBtn} onPress={openAdd} activeOpacity={0.85}>
            <Plus size={14} color="#FFFFFF" />
            <Text style={styles.addBtnText}>Add Product</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <Text style={styles.helperText}>
        Add up to {MAX_BUSINESS_PRODUCTS} products with image, name, ₹ price, and description.
      </Text>

      {value.length > 0 ? (
        <View style={styles.list}>
          {value.map((item) => (
            <View key={item.id} style={styles.card}>
              {item.imageUrl ? (
                <Image source={{ uri: item.imageUrl }} style={styles.thumb} resizeMode="cover" />
              ) : (
                <View style={styles.thumbFallback}>
                  <ShoppingBag size={20} color={COLORS.primary} />
                </View>
              )}
              <View style={styles.cardBody}>
                <Text style={styles.cardName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.cardPrice}>₹{item.priceInr}</Text>
                {item.description ? (
                  <Text style={styles.cardDesc} numberOfLines={2}>
                    {item.description}
                  </Text>
                ) : null}
              </View>
              <View style={styles.actions}>
                <TouchableOpacity onPress={() => openEdit(item)} style={styles.iconBtn}>
                  <Edit3 size={15} color={COLORS.primary} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.iconBtn}>
                  <Trash2 size={15} color="#DC2626" />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      ) : null}

      <Modal
        visible={modalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingId ? 'Edit Product' : 'Add Product'}
              </Text>
              <TouchableOpacity onPress={() => setModalOpen(false)}>
                <X size={20} color="#4B5563" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.imgPicker}
              onPress={handlePickImage}
              disabled={uploading}
            >
              {uploading ? (
                <ActivityIndicator size="small" color={COLORS.primary} />
              ) : imageUrl ? (
                <Image source={{ uri: imageUrl }} style={styles.pickedImg} resizeMode="cover" />
              ) : (
                <View style={{ alignItems: 'center', gap: 4 }}>
                  <ImagePlus size={22} color={COLORS.primary} />
                  <Text style={styles.imgPickerText}>Upload Product Image</Text>
                </View>
              )}
            </TouchableOpacity>

            <Text style={styles.label}>Product Name *</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="e.g. Silk Saree / Home Repair Kit"
              placeholderTextColor="#9CA3AF"
            />

            <Text style={styles.label}>Product Price (₹) *</Text>
            <TextInput
              style={styles.input}
              value={priceInr}
              onChangeText={setPriceInr}
              placeholder="e.g. 499"
              placeholderTextColor="#9CA3AF"
              keyboardType="numeric"
            />

            <Text style={styles.label}>Product Description</Text>
            <TextInput
              style={[styles.input, { minHeight: 72, textAlignVertical: 'top' }]}
              value={description}
              onChangeText={setDescription}
              placeholder="Describe features, quality, or sizing..."
              placeholderTextColor="#9CA3AF"
              multiline
            />

            {err ? <Text style={styles.errText}>{err}</Text> : null}

            <TouchableOpacity style={styles.saveBtn} onPress={handleSave} disabled={uploading}>
              <Text style={styles.saveBtnText}>Save Product</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export const ProductsDisplay: React.FC<{ products?: DraftProductItem[] }> = ({
  products,
}) => {
  if (!products || products.length === 0) return null;
  return (
    <View style={styles.displayCard}>
      <View style={styles.titleRow}>
        <ShoppingBag size={18} color={COLORS.primary} />
        <Text style={styles.sectionTitle}>Products ({products.length})</Text>
      </View>
      <View style={styles.list}>
        {products.map((item) => (
          <View key={item.id} style={styles.card}>
            {item.imageUrl ? (
              <Image source={{ uri: item.imageUrl }} style={styles.thumb} resizeMode="cover" />
            ) : (
              <View style={styles.thumbFallback}>
                <ShoppingBag size={20} color={COLORS.primary} />
              </View>
            )}
            <View style={styles.cardBody}>
              <Text style={styles.cardName}>{item.name}</Text>
              <Text style={styles.cardPrice}>₹{item.priceInr}</Text>
              {item.description ? (
                <Text style={styles.cardDesc} numberOfLines={3}>
                  {item.description}
                </Text>
              ) : null}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  displayCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    gap: 10,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionTitle: { fontSize: 15.5, fontWeight: '800', color: COLORS.textPrimary },
  helperText: { fontSize: 12, color: COLORS.textMuted },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },
  addBtnText: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '800' },
  list: { gap: 8, marginTop: 4 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  thumb: { width: 56, height: 56, borderRadius: 10, backgroundColor: '#E5E7EB' },
  thumbFallback: {
    width: 56,
    height: 56,
    borderRadius: 10,
    backgroundColor: '#FFF7ED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: { flex: 1, minWidth: 0, gap: 2 },
  cardName: { fontSize: 14, fontWeight: '800', color: COLORS.textPrimary },
  cardPrice: { fontSize: 13.5, fontWeight: '800', color: COLORS.primary },
  cardDesc: { fontSize: 12, color: COLORS.textSecondary },
  actions: { flexDirection: 'row', gap: 6 },
  iconBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(17,24,39,0.55)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 10 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  modalTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary },
  imgPicker: {
    height: 120,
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
  imgPickerText: { fontSize: 12.5, fontWeight: '700', color: COLORS.primary },
  label: { fontSize: 12.5, fontWeight: '700', color: '#374151', marginTop: 2 },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: '#111827',
    backgroundColor: '#F9FAFB',
  },
  errText: { fontSize: 12.5, fontWeight: '700', color: '#DC2626' },
  saveBtn: {
    marginTop: 4,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
  },
  saveBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
});
