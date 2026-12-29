import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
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
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Edit3,
  Plus,
  Trash2,
  X,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  adminAddDynamicFieldApi,
  adminCreateDynamicCategoryApi,
  adminCreateDynamicSubcategoryApi,
  adminDeleteDynamicFieldApi,
  adminModerateDynamicCategoryApi,
  adminUpdateDynamicFieldApi,
  DynamicCategoryTreeDTO,
  DynamicFieldType,
  DynamicFormFieldDTO,
  DynamicSubcategoryDTO,
  fetchDynamicCategoriesTreeApi,
  fetchDynamicFormSchemaApi,
} from '../api/backendApi';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../theme/theme';

const FIELD_TYPES: DynamicFieldType[] = [
  'text',
  'number',
  'price',
  'textarea',
  'dropdown',
  'multiselect',
  'checkbox',
  'date',
  'location',
  'social',
  'image',
  'video',
];

interface AdminFormBuilderScreenProps {
  onBack: () => void;
}

export const AdminFormBuilderScreen: React.FC<AdminFormBuilderScreenProps> = ({
  onBack,
}) => {
  const insets = useSafeAreaInsets();
  const { accessToken } = useAuth();

  const [profileType, setProfileType] = useState<'business' | 'professional' | 'student'>(
    'business'
  );
  const [categories, setCategories] = useState<DynamicCategoryTreeDTO[]>([]);
  const [selectedCat, setSelectedCat] = useState<DynamicCategoryTreeDTO | null>(null);
  const [selectedSub, setSelectedSub] = useState<DynamicSubcategoryDTO | null>(null);
  const [fields, setFields] = useState<DynamicFormFieldDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Add category / subcategory
  const [newCatName, setNewCatName] = useState('');
  const [newSubName, setNewSubName] = useState('');

  // Add/Edit Field Modal
  const [fieldModalOpen, setFieldModalOpen] = useState(false);
  const [editingField, setEditingField] = useState<DynamicFormFieldDTO | null>(null);
  const [fieldLabel, setFieldLabel] = useState('');
  const [fieldType, setFieldType] = useState<DynamicFieldType>('text');
  const [fieldPlaceholder, setFieldPlaceholder] = useState('');
  const [fieldOptionsText, setFieldOptionsText] = useState('');
  const [fieldRequired, setFieldRequired] = useState(false);
  const [savingField, setSavingField] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchDynamicCategoriesTreeApi(profileType, true);
      const list = res.categories || [];
      setCategories(list);
      if (list.length > 0) {
        const first = list[0];
        setSelectedCat(first);
        setSelectedSub(first.subcategories?.[0] || null);
      } else {
        setSelectedCat(null);
        setSelectedSub(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load categories.');
    } finally {
      setLoading(false);
    }
  }, [profileType]);

  useEffect(() => {
    Promise.resolve().then(() => {
      void loadCategories();
    });
  }, [loadCategories]);

  const loadFields = useCallback(async () => {
    if (!selectedCat) {
      setFields([]);
      return;
    }
    try {
      const res = await fetchDynamicFormSchemaApi({
        profileType,
        categoryKey: selectedCat.key,
        subcategoryKey: selectedSub?.key || null,
        includeDisabled: true,
      });
      setFields(res.form.fields || []);
    } catch {
      setFields([]);
    }
  }, [profileType, selectedCat, selectedSub]);

  useEffect(() => {
    Promise.resolve().then(() => {
      void loadFields();
    });
  }, [loadFields]);

  const handleAddCategory = async () => {
    if (!accessToken || newCatName.trim().length < 2) return;
    try {
      await adminCreateDynamicCategoryApi(
        { profileType, name: newCatName.trim() },
        accessToken
      );
      setNewCatName('');
      await loadCategories();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add category.');
    }
  };

  const handleAddSubcategory = async () => {
    if (!accessToken || !selectedCat || newSubName.trim().length < 2) return;
    try {
      await adminCreateDynamicSubcategoryApi(
        { categoryId: selectedCat.id, name: newSubName.trim() },
        accessToken
      );
      setNewSubName('');
      await loadCategories();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add subcategory.');
    }
  };

  const openAddField = () => {
    setEditingField(null);
    setFieldLabel('');
    setFieldType('text');
    setFieldPlaceholder('');
    setFieldOptionsText('');
    setFieldRequired(false);
    setFieldModalOpen(true);
  };

  const openEditField = (f: DynamicFormFieldDTO) => {
    setEditingField(f);
    setFieldLabel(f.label);
    setFieldType(f.fieldType);
    setFieldPlaceholder(f.placeholder || '');
    setFieldOptionsText(Array.isArray(f.optionsJson) ? f.optionsJson.join(', ') : '');
    setFieldRequired(f.isRequired);
    setFieldModalOpen(true);
  };

  const handleSaveField = async () => {
    if (!accessToken || !selectedCat || !fieldLabel.trim()) return;
    setSavingField(true);
    setError('');
    try {
      const options = fieldOptionsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      if (editingField) {
        await adminUpdateDynamicFieldApi(
          editingField.id,
          {
            label: fieldLabel.trim(),
            fieldType,
            placeholder: fieldPlaceholder.trim() || null,
            options: options.length > 0 ? options : null,
            isRequired: fieldRequired,
          },
          accessToken
        );
      } else {
        await adminAddDynamicFieldApi(
          {
            profileType,
            categoryKey: selectedCat.key,
            subcategoryKey: selectedSub?.key || null,
            label: fieldLabel.trim(),
            fieldType,
            placeholder: fieldPlaceholder.trim() || undefined,
            options: options.length > 0 ? options : undefined,
            isRequired: fieldRequired,
          },
          accessToken
        );
      }
      setFieldModalOpen(false);
      await loadFields();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save field.');
    } finally {
      setSavingField(false);
    }
  };

  const handleToggleEnabled = async (f: DynamicFormFieldDTO) => {
    if (!accessToken) return;
    await adminUpdateDynamicFieldApi(
      f.id,
      { isEnabled: !f.isEnabled },
      accessToken
    ).catch(() => {});
    await loadFields();
  };

  const handleMoveField = async (index: number, dir: -1 | 1) => {
    if (!accessToken) return;
    const target = index + dir;
    if (target < 0 || target >= fields.length) return;
    const a = fields[index];
    const b = fields[target];
    await Promise.all([
      adminUpdateDynamicFieldApi(a.id, { sortOrder: b.sortOrder }, accessToken),
      adminUpdateDynamicFieldApi(b.id, { sortOrder: a.sortOrder }, accessToken),
    ]).catch(() => {});
    await loadFields();
  };

  const handleDeleteField = (f: DynamicFormFieldDTO) => {
    if (!accessToken) return;
    Alert.alert('Delete Field', `Delete "${f.label}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await adminDeleteDynamicFieldApi(f.id, accessToken).catch(() => {});
          await loadFields();
        },
      },
    ]);
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) }]}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft size={20} color="#111827" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Admin Form Builder</Text>
          <Text style={styles.headerSub}>Manage Categories & Dynamic Fields</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 24) + 24 },
        ]}
      >
        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        {/* Profile Type Tabs */}
        <View style={styles.tabRow}>
          {(['business', 'professional', 'student'] as const).map((pt) => (
            <TouchableOpacity
              key={pt}
              style={[styles.tabBtn, profileType === pt && styles.tabBtnActive]}
              onPress={() => setProfileType(pt)}
            >
              <Text
                style={[styles.tabText, profileType === pt && styles.tabTextActive]}
              >
                {pt.charAt(0).toUpperCase() + pt.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Categories */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Main Categories</Text>
          {loading ? (
            <ActivityIndicator size="small" color={COLORS.primary} />
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.chipRow}>
                {categories.map((c) => (
                  <TouchableOpacity
                    key={c.id}
                    style={[
                      styles.chip,
                      selectedCat?.id === c.id && styles.chipActive,
                    ]}
                    onPress={() => {
                      setSelectedCat(c);
                      setSelectedSub(c.subcategories?.[0] || null);
                    }}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        selectedCat?.id === c.id && styles.chipTextActive,
                      ]}
                    >
                      {c.name}
                      {c.isCustom ? ` (${c.approvalStatus})` : ''}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          )}

          {selectedCat?.isCustom && accessToken ? (
            <View style={styles.modRow}>
              <Text style={styles.modLabel}>Custom Category Approval:</Text>
              {(['APPROVED', 'PENDING', 'REJECTED'] as const).map((st) => (
                <TouchableOpacity
                  key={st}
                  style={[
                    styles.modBtn,
                    selectedCat.approvalStatus === st && styles.modBtnActive,
                  ]}
                  onPress={async () => {
                    await adminModerateDynamicCategoryApi(selectedCat.id, st, accessToken);
                    await loadCategories();
                  }}
                >
                  <Text style={styles.modBtnText}>{st}</Text>
                </TouchableOpacity>
              ))}
            </View>
          ) : null}

          <View style={styles.inlineAddRow}>
            <TextInput
              style={[styles.input, { flex: 1 }]}
              value={newCatName}
              onChangeText={setNewCatName}
              placeholder="New main category name..."
              placeholderTextColor="#9CA3AF"
            />
            <TouchableOpacity style={styles.addBtn} onPress={handleAddCategory}>
              <Plus size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Subcategories */}
        {selectedCat ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>
              Subcategories ({selectedCat.name})
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.chipRow}>
                <TouchableOpacity
                  style={[styles.chip, !selectedSub && styles.chipActive]}
                  onPress={() => setSelectedSub(null)}
                >
                  <Text
                    style={[styles.chipText, !selectedSub && styles.chipTextActive]}
                  >
                    Default Form
                  </Text>
                </TouchableOpacity>
                {(selectedCat.subcategories || []).map((s) => (
                  <TouchableOpacity
                    key={s.id}
                    style={[
                      styles.chip,
                      selectedSub?.id === s.id && styles.chipActive,
                    ]}
                    onPress={() => setSelectedSub(s)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        selectedSub?.id === s.id && styles.chipTextActive,
                      ]}
                    >
                      {s.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
            <View style={styles.inlineAddRow}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                value={newSubName}
                onChangeText={setNewSubName}
                placeholder={`Add subcategory to ${selectedCat.name}...`}
                placeholderTextColor="#9CA3AF"
              />
              <TouchableOpacity style={styles.addBtn} onPress={handleAddSubcategory}>
                <Plus size={16} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>
        ) : null}

        {/* Form Fields */}
        {selectedCat ? (
          <View style={styles.card}>
            <View style={styles.fieldsHeader}>
              <Text style={styles.cardTitle}>
                Form Fields ({selectedSub ? selectedSub.name : selectedCat.name})
              </Text>
              <TouchableOpacity style={styles.addFieldBtn} onPress={openAddField}>
                <Plus size={14} color="#FFFFFF" />
                <Text style={styles.addFieldText}>Add Field</Text>
              </TouchableOpacity>
            </View>

            {fields.map((f, idx) => (
              <View key={f.id} style={styles.fieldItem}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldItemLabel}>
                    {f.label}
                    {f.isRequired ? ' *' : ''}
                  </Text>
                  <Text style={styles.fieldItemMeta}>
                    {f.fieldType} • {f.isEnabled ? 'Enabled' : 'Disabled'}
                  </Text>
                </View>

                <TouchableOpacity
                  style={styles.iconBtn}
                  onPress={() => handleMoveField(idx, -1)}
                >
                  <ArrowUp size={14} color="#374151" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.iconBtn}
                  onPress={() => handleMoveField(idx, 1)}
                >
                  <ArrowDown size={14} color="#374151" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.iconBtn}
                  onPress={() => handleToggleEnabled(f)}
                >
                  <Check
                    size={14}
                    color={f.isEnabled ? '#16A34A' : '#9CA3AF'}
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.iconBtn}
                  onPress={() => openEditField(f)}
                >
                  <Edit3 size={14} color={COLORS.primary} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.iconBtn}
                  onPress={() => handleDeleteField(f)}
                >
                  <Trash2 size={14} color="#DC2626" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>

      {/* Add/Edit Field Modal */}
      <Modal
        visible={fieldModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setFieldModalOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingField ? 'Edit Form Field' : 'Add Form Field'}
              </Text>
              <TouchableOpacity onPress={() => setFieldModalOpen(false)}>
                <X size={20} color="#111827" />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>Field Label *</Text>
            <TextInput
              style={styles.input}
              value={fieldLabel}
              onChangeText={setFieldLabel}
              placeholder="e.g. Sound System Details"
              placeholderTextColor="#9CA3AF"
            />

            <Text style={styles.modalLabel}>Field Type</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.chipRow}>
                {FIELD_TYPES.map((ft) => (
                  <TouchableOpacity
                    key={ft}
                    style={[styles.chip, fieldType === ft && styles.chipActive]}
                    onPress={() => setFieldType(ft)}
                  >
                    <Text
                      style={[
                        styles.chipText,
                        fieldType === ft && styles.chipTextActive,
                      ]}
                    >
                      {ft}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <Text style={styles.modalLabel}>Placeholder (optional)</Text>
            <TextInput
              style={styles.input}
              value={fieldPlaceholder}
              onChangeText={setFieldPlaceholder}
              placeholder="Helper placeholder text..."
              placeholderTextColor="#9CA3AF"
            />

            {fieldType === 'dropdown' || fieldType === 'multiselect' ? (
              <>
                <Text style={styles.modalLabel}>Options (comma separated)</Text>
                <TextInput
                  style={styles.input}
                  value={fieldOptionsText}
                  onChangeText={setFieldOptionsText}
                  placeholder="Option 1, Option 2, Option 3"
                  placeholderTextColor="#9CA3AF"
                />
              </>
            ) : null}

            <TouchableOpacity
              style={styles.reqRow}
              onPress={() => setFieldRequired((v) => !v)}
            >
              <View style={[styles.reqBox, fieldRequired && styles.reqBoxActive]}>
                {fieldRequired ? <Check size={13} color="#FFFFFF" /> : null}
              </View>
              <Text style={styles.modalLabel}>Required Field</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.saveModalBtn}
              onPress={handleSaveField}
              disabled={savingField}
            >
              {savingField ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.saveModalBtnText}>Save Field</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 17, fontWeight: '800', color: '#111827' },
  headerSub: { fontSize: 12, color: '#6B7280', marginTop: 1 },
  scrollContent: { padding: 16, gap: 14 },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: '#E5E7EB',
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9,
    alignItems: 'center',
  },
  tabBtnActive: { backgroundColor: '#FFFFFF' },
  tabText: { fontSize: 13, fontWeight: '700', color: '#4B5563' },
  tabTextActive: { color: COLORS.primary },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 10,
  },
  cardTitle: { fontSize: 14.5, fontWeight: '800', color: '#111827' },
  chipRow: { flexDirection: 'row', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12.5, fontWeight: '600', color: '#374151' },
  chipTextActive: { color: '#FFFFFF', fontWeight: '700' },
  inlineAddRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13.5,
    color: '#111827',
    backgroundColor: '#FFFFFF',
  },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  modLabel: { fontSize: 12, fontWeight: '700', color: '#374151' },
  modBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
  },
  modBtnActive: { backgroundColor: '#FED7AA' },
  modBtnText: { fontSize: 11, fontWeight: '700', color: '#111827' },
  fieldsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  addFieldBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
  },
  addFieldText: { fontSize: 12, fontWeight: '700', color: '#FFFFFF' },
  fieldItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  fieldItemLabel: { fontSize: 13.5, fontWeight: '700', color: '#111827' },
  fieldItemMeta: { fontSize: 11.5, color: '#6B7280' },
  iconBtn: {
    width: 28,
    height: 28,
    borderRadius: 7,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBox: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    padding: 12,
  },
  errorText: { fontSize: 13, fontWeight: '600', color: '#DC2626' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    gap: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: { fontSize: 17, fontWeight: '800', color: '#111827' },
  modalLabel: { fontSize: 13, fontWeight: '700', color: '#374151' },
  reqRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 },
  reqBox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: '#D1D5DB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reqBoxActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  saveModalBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 4,
  },
  saveModalBtnText: { fontSize: 14.5, fontWeight: '800', color: '#FFFFFF' },
});
