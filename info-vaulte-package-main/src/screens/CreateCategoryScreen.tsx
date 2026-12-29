import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ArrowLeft, Check, Search, Sparkles } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  createDynamicCategory,
  DynamicCategoryDTO,
  fetchDynamicCategories,
} from '../api/profileSystemApi';
import { MenuCategoryIcon } from '../components/MenuCategoryIcon';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { DIRECTORY_MAIN_CATEGORIES } from '../data/directoryCategories';
import { ALL_CATEGORY_ICONS, suggestIconsForCategory } from '../data/iconSearch';
import { MenuIconKey } from '../data/menuCategories';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/theme';

interface CreateCategoryScreenProps {
  onBack: () => void;
  onCategoryCreated: (category: DynamicCategoryDTO) => void;
  onSelectExistingCategory: (categoryId: string, categoryName?: string) => void;
}

const CATEGORY_TYPES = [
  { key: 'shops', labelEn: 'Shops', labelTa: 'கடைகள்' },
  { key: 'services', labelEn: 'Services', labelTa: 'சேவைகள்' },
  { key: 'transport', labelEn: 'Transport & Travel', labelTa: 'போக்குவரத்து' },
  { key: 'government', labelEn: 'Government', labelTa: 'அரசு' },
  { key: 'career', labelEn: 'Career Hub', labelTa: 'வேலை மையம்' },
  { key: 'clubs', labelEn: 'Clubs', labelTa: 'மன்றங்கள்' },
  { key: 'general', labelEn: 'General', labelTa: 'பொது' },
];

export const CreateCategoryScreen: React.FC<CreateCategoryScreenProps> = ({
  onBack,
  onCategoryCreated,
  onSelectExistingCategory,
}) => {
  const insets = useSafeAreaInsets();
  const { customerToken } = useAuth();
  const { language } = useLanguage();
  const isTa = language === 'ta';

  const [name, setName] = useState('');
  const [nameTamil, setNameTamil] = useState('');
  const [description, setDescription] = useState('');
  const [categoryType, setCategoryType] = useState('services');
  const [selectedIcon, setSelectedIcon] = useState<MenuIconKey>('store');
  const [manualIconPicked, setManualIconPicked] = useState(false);
  const [iconQuery, setIconQuery] = useState('');

  const [existingCats, setExistingCats] = useState<DynamicCategoryDTO[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDynamicCategories({}, customerToken)
      .then((res) => setExistingCats(res.categories || []))
      .catch(() => {});
  }, [customerToken]);

  const suggestedIcons = useMemo(() => suggestIconsForCategory(name), [name]);
  const activeIcon: MenuIconKey = manualIconPicked
    ? selectedIcon
    : suggestedIcons[0] || 'store';

  const normalizedInput = name.trim().toLowerCase().replace(/\s+/g, ' ');

  const duplicateMatches = useMemo(() => {
    if (!normalizedInput) return [];
    const matches: { id: string; name: string; isBuiltin: boolean }[] = [];

    for (const main of DIRECTORY_MAIN_CATEGORIES) {
      if (main.name.toLowerCase().includes(normalizedInput)) {
        matches.push({ id: main.id, name: main.name, isBuiltin: true });
      }
    }
    for (const dc of existingCats) {
      if (dc.name.toLowerCase().includes(normalizedInput)) {
        matches.push({ id: dc.id, name: dc.name, isBuiltin: false });
      }
    }
    return matches.slice(0, 5);
  }, [normalizedInput, existingCats]);

  const exactDuplicate = useMemo(() => {
    if (!normalizedInput) return null;
    return duplicateMatches.find(
      (m) => m.name.toLowerCase().replace(/\s+/g, ' ') === normalizedInput
    );
  }, [duplicateMatches, normalizedInput]);

  const visibleGridIcons = useMemo(() => {
    const q = iconQuery.trim().toLowerCase();
    if (!q) return ALL_CATEGORY_ICONS;
    return ALL_CATEGORY_ICONS.filter((ic) => ic.includes(q));
  }, [iconQuery]);

  const handleCreate = async () => {
    setError('');
    if (!customerToken) {
      setError(
        isTa
          ? 'வகை உருவாக்க முதலில் உள்நுழையவும்.'
          : 'Please sign in to create a category.'
      );
      return;
    }
    if (!name.trim()) {
      setError(
        isTa ? 'வகை பெயர் அவசியம்.' : 'Category Name is required.'
      );
      return;
    }
    if (exactDuplicate) {
      setError(
        isTa
          ? `"${exactDuplicate.name}" ஏற்கனவே உள்ளது. கீழே இருந்து தேர்ந்தெடுக்கவும்.`
          : `"${exactDuplicate.name}" already exists. Please select it below.`
      );
      return;
    }

    setBusy(true);
    try {
      const res = await createDynamicCategory(
        {
          name: name.trim(),
          nameTamil: nameTamil.trim() || undefined,
          description: description.trim() || undefined,
          profileType: categoryType,
          icon: activeIcon,
        },
        customerToken
      );
      onCategoryCreated(res.category);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Unable to create category.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 14) }]}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <ArrowLeft size={20} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>
            {isTa ? 'உங்கள் வகையை உருவாக்குங்கள்' : 'Create Your Own Category'}
          </Text>
          <Text style={styles.headerSub}>
            {isTa
              ? 'தனிப்பயன் வகை மற்றும் ஐகானைச் சேர்க்கவும்'
              : 'Add a dynamic category with automatic icon suggestions'}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          {error ? (
            <View style={styles.errBox}>
              <Text style={styles.errText}>{error}</Text>
            </View>
          ) : null}

          <Text style={styles.label}>
            {isTa ? 'வகை பெயர் *' : 'Category Name *'}
          </Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder={
              isTa
                ? 'எ.கா. Photography, Event Management'
                : 'e.g. Photography, Event Management, Interior Design'
            }
          />

          {/* Duplicate Category Protection */}
          {duplicateMatches.length > 0 ? (
            <View style={styles.dupBox}>
              <Text style={styles.dupTitle}>
                {isTa
                  ? 'ஒத்த வகைகள் ஏற்கனவே உள்ளன:'
                  : 'Similar existing categories found:'}
              </Text>
              <View style={styles.chipRow}>
                {duplicateMatches.map((m) => (
                  <TouchableOpacity
                    key={m.id}
                    style={styles.dupChip}
                    onPress={() => onSelectExistingCategory(m.id, m.name)}
                  >
                    <Text style={styles.dupChipText}>Select {m.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ) : null}

          <Text style={styles.label}>
            {isTa ? 'தமிழ் வகை பெயர் (விருப்பம்)' : 'Category Name in Tamil (optional)'}
          </Text>
          <TextInput
            style={styles.input}
            value={nameTamil}
            onChangeText={setNameTamil}
            placeholder="தமிழ் பெயர்..."
          />

          <Text style={styles.label}>
            {isTa ? 'வகை விளக்கம் (விருப்பம்)' : 'Category Description (optional)'}
          </Text>
          <TextInput
            style={[styles.input, { minHeight: 72, textAlignVertical: 'top' }]}
            multiline
            value={description}
            onChangeText={setDescription}
            placeholder={
              isTa ? 'சுருக்கமான விளக்கம்...' : 'Short description of this category...'
            }
          />

          <Text style={styles.label}>
            {isTa ? 'வகை பிரிவு' : 'Category Type'}
          </Text>
          <View style={styles.chipRow}>
            {CATEGORY_TYPES.map((ct) => (
              <TouchableOpacity
                key={ct.key}
                style={[
                  styles.chip,
                  categoryType === ct.key && styles.chipActive,
                ]}
                onPress={() => setCategoryType(ct.key)}
              >
                <Text
                  style={[
                    styles.chipText,
                    categoryType === ct.key && styles.chipTextActive,
                  ]}
                >
                  {isTa ? ct.labelTa : ct.labelEn}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Automatic Icon Suggestions */}
          <View style={styles.suggestHeader}>
            <Sparkles size={15} color={COLORS.primary} />
            <Text style={styles.label}>
              {isTa ? 'பரிந்துரைக்கப்பட்ட ஐகான்கள்' : 'Suggested Icons'}
            </Text>
          </View>
          <View style={styles.iconRow}>
            {suggestedIcons.map((ic) => {
              const active = activeIcon === ic;
              return (
                <TouchableOpacity
                  key={`sug-${ic}`}
                  style={[styles.iconTile, active && styles.iconTileActive]}
                  onPress={() => {
                    setSelectedIcon(ic);
                    setManualIconPicked(true);
                  }}
                >
                  <MenuCategoryIcon
                    name={ic}
                    size={20}
                    color={active ? '#FFFFFF' : COLORS.primary}
                  />
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Search All Icons */}
          <Text style={styles.label}>
            {isTa ? 'அனைத்து ஐகான்களிலிருந்தும் தேர்வு செய்' : 'Choose Any Icon'}
          </Text>
          <View style={styles.iconSearchBox}>
            <Search size={15} color={COLORS.primary} />
            <TextInput
              style={styles.iconSearchInput}
              value={iconQuery}
              onChangeText={setIconQuery}
              placeholder="Search icon (e.g. camera, car, trophy)..."
            />
          </View>
          <View style={styles.iconRow}>
            {visibleGridIcons.map((ic) => {
              const active = activeIcon === ic;
              return (
                <TouchableOpacity
                  key={`all-${ic}`}
                  style={[styles.iconTile, active && styles.iconTileActive]}
                  onPress={() => {
                    setSelectedIcon(ic);
                    setManualIconPicked(true);
                  }}
                >
                  <MenuCategoryIcon
                    name={ic}
                    size={18}
                    color={active ? '#FFFFFF' : COLORS.textPrimary}
                  />
                  {active ? (
                    <View style={styles.checkDot}>
                      <Check size={9} color="#FFFFFF" />
                    </View>
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            style={[styles.createBtn, Boolean(exactDuplicate) && { opacity: 0.5 }]}
            disabled={busy || Boolean(exactDuplicate)}
            onPress={handleCreate}
            activeOpacity={0.85}
          >
            {busy ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.createBtnText}>
                {isTa ? 'வகை உருவாக்கு' : 'Create Category'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingBottom: 14,
    ...SHADOWS.subtle,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary },
  headerSub: { fontSize: 12, color: COLORS.textSecondary },
  scrollContent: { padding: SPACING.md, paddingBottom: 40 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: 16,
    gap: 10,
    ...SHADOWS.card,
  },
  errBox: { backgroundColor: '#FEE2E2', padding: 10, borderRadius: RADIUS.md },
  errText: { color: '#991B1B', fontSize: 13, fontWeight: '600' },
  label: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary, marginTop: 4 },
  input: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  dupBox: {
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.lg,
    padding: 10,
    gap: 6,
  },
  dupTitle: { fontSize: 12, fontWeight: '700', color: COLORS.textPrimary },
  dupChip: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  dupChipText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    backgroundColor: COLORS.background,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.pill,
  },
  chipActive: { backgroundColor: COLORS.primary },
  chipText: { fontSize: 12.5, fontWeight: '600', color: COLORS.textPrimary },
  chipTextActive: { color: '#FFFFFF' },
  suggestHeader: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 },
  iconRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  iconTile: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  iconTileActive: { backgroundColor: COLORS.primary },
  checkDot: {
    position: 'absolute',
    top: -3,
    right: -3,
    width: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: '#080808',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconSearchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  iconSearchInput: { flex: 1, fontSize: 13, color: COLORS.textPrimary },
  createBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.pill,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 12,
  },
  createBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
});
