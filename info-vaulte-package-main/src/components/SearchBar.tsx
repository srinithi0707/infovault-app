import React, { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { MapPin, Search, SlidersHorizontal, X } from 'lucide-react-native';
import { CATEGORIES } from '../data/categories';
import { LISTINGS } from '../data/listings';
import { COLORS, RADIUS, SEARCH_INPUT_BASE, SHADOWS, SPACING } from '../theme/theme';
import { ListingKind } from '../types';
import { SearchSuggestionsSkeleton } from './Skeleton';

interface SearchBarProps {
  query: string;
  onChangeQuery: (text: string) => void;
  activeFilter: ListingKind | 'all';
  onChangeFilter: (filter: ListingKind | 'all') => void;
  onSelectListing: (listingId: string) => void;
  onSelectCategory: (categoryId: string) => void;
  isSearching?: boolean;
}

const FILTER_OPTIONS: { key: ListingKind | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'shop', label: 'Shops' },
  { key: 'service', label: 'Services' },
  { key: 'transport', label: 'Transport' },
  { key: 'tourist', label: 'Tourist' },
  { key: 'emergency', label: 'Emergency' },
];

export const SearchBar: React.FC<SearchBarProps> = ({
  query,
  onChangeQuery,
  activeFilter,
  onChangeFilter,
  onSelectListing,
  onSelectCategory,
  isSearching = false,
}) => {
  const [showFilters, setShowFilters] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { listings: [], categories: [] };

    const matchedCategories = CATEGORIES.filter((cat) =>
      cat.title.toLowerCase().includes(q) ||
      cat.subcategories.some((sub) => sub.name.toLowerCase().includes(q))
    ).slice(0, 3);

    const matchedListings = LISTINGS.filter((item) => {
      if (activeFilter !== 'all' && item.kind !== activeFilter) return false;
      return (
        item.name.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q) ||
        item.subcategory.toLowerCase().includes(q) ||
        item.district.toLowerCase().includes(q) ||
        item.shortDescription.toLowerCase().includes(q)
      );
    }).slice(0, 5);

    return { listings: matchedListings, categories: matchedCategories };
  }, [query, activeFilter]);

  const hasSuggestions =
    query.trim().length > 0 &&
    (suggestions.listings.length > 0 || suggestions.categories.length > 0);

  return (
    <View style={styles.wrapper}>
      <View style={[styles.searchPill, isFocused && styles.searchPillFocused]}>
        <Search
          size={19}
          color={COLORS.primary}
          strokeWidth={2.2}
        />
        <TextInput
          value={query}
          onChangeText={onChangeQuery}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder="Search shops, services, transport..."
          placeholderTextColor={COLORS.textMuted}
          style={styles.input}
          returnKeyType="search"
        />
        {query.length > 0 && (
          <TouchableOpacity
            onPress={() => onChangeQuery('')}
            style={styles.clearBtn}
            accessibilityLabel="Clear search"
          >
            <X size={17} color={COLORS.textMuted} />
          </TouchableOpacity>
        )}
        <TouchableOpacity
          onPress={() => setShowFilters((prev) => !prev)}
          style={[
            styles.filterBtn,
            (showFilters || activeFilter !== 'all') && styles.filterBtnActive,
          ]}
          accessibilityLabel="Toggle search filters"
        >
          <SlidersHorizontal
            size={19}
            color={
              showFilters || activeFilter !== 'all'
                ? COLORS.primary
                : COLORS.textPrimary
            }
            strokeWidth={2.1}
          />
        </TouchableOpacity>
      </View>

      {showFilters && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterChipsRow}
        >
          {FILTER_OPTIONS.map((opt) => {
            const selected = activeFilter === opt.key;
            return (
              <TouchableOpacity
                key={opt.key}
                onPress={() => onChangeFilter(opt.key)}
                style={[styles.filterChip, selected && styles.filterChipActive]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    selected && styles.filterChipTextActive,
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}

      {isSearching && query.trim().length > 0 && <SearchSuggestionsSkeleton />}

      {!isSearching && hasSuggestions && (
        <View style={styles.suggestionsBox}>
          {suggestions.categories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              onPress={() => {
                onChangeQuery('');
                onSelectCategory(cat.id);
              }}
              style={styles.suggestionRow}
            >
              <View style={styles.suggestionBadge}>
                <Text style={styles.suggestionBadgeText}>Category</Text>
              </View>
              <Text style={styles.suggestionTitle} numberOfLines={1}>
                {cat.title}
              </Text>
            </TouchableOpacity>
          ))}

          {suggestions.listings.map((item) => (
            <TouchableOpacity
              key={item.id}
              onPress={() => {
                onChangeQuery('');
                onSelectListing(item.id);
              }}
              style={styles.suggestionRow}
            >
              <View style={styles.suggestionLeft}>
                <Text style={styles.suggestionTitle} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.suggestionSub} numberOfLines={1}>
                  {item.categoryLabel} • {item.area}
                </Text>
              </View>
              <View style={styles.suggestionDistrict}>
                <MapPin size={12} color={COLORS.primary} />
                <Text style={styles.suggestionDistrictText}>{item.district}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginTop: SPACING.md,
    paddingHorizontal: SPACING.lg,
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    zIndex: 20,
  },
  searchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    paddingHorizontal: 16,
    height: 52,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    ...SHADOWS.subtle,
  },
  searchPillFocused: {
    borderColor: COLORS.primary,
    backgroundColor: '#FFFFFF',
    ...SHADOWS.card,
  },
  input: {
    ...SEARCH_INPUT_BASE,
    marginLeft: 10,
    fontSize: 14.5,
    color: COLORS.textPrimary,
    fontWeight: '500',
    paddingVertical: 0,
  },
  clearBtn: {
    padding: 4,
    marginRight: 4,
  },
  filterBtn: {
    padding: 6,
    borderRadius: RADIUS.pill,
  },
  filterBtnActive: {
    backgroundColor: COLORS.primaryLight,
  },
  filterChipsRow: {
    paddingTop: 10,
    gap: 8,
  },
  filterChip: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterChipText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  filterChipTextActive: {
    color: COLORS.textInverse,
  },
  suggestionsBox: {
    marginTop: 6,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 4,
    ...SHADOWS.floating,
  },
  suggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  suggestionLeft: {
    flex: 1,
    marginRight: 8,
  },
  suggestionBadge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
    marginRight: 10,
  },
  suggestionBadgeText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '700',
  },
  suggestionTitle: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  suggestionSub: {
    fontSize: 11.5,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  suggestionDistrict: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  suggestionDistrictText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
});
