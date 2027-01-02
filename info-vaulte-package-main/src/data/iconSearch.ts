import { MenuIconKey } from './menuCategories';

export const ALL_CATEGORY_ICONS: MenuIconKey[] = [
  'store',
  'shopping-bag',
  'shopping-cart',
  'shirt',
  'smartphone',
  'laptop',
  'camera',
  'sparkles',
  'calendar-check',
  'calendar-heart',
  'wrench',
  'hammer',
  'zap',
  'droplets',
  'wind',
  'car',
  'bus',
  'bike',
  'truck',
  'palmtree',
  'landmark',
  'trophy',
  'award',
  'briefcase',
  'briefcase-business',
  'graduation-cap',
  'book-open',
  'home',
  'building-2',
  'heart-pulse',
  'utensils',
  'cake',
  'gem',
  'trees',
  'sprout',
  'compass',
  'siren',
];

const ICON_KEYWORDS: { icon: MenuIconKey; keywords: string[] }[] = [
  { icon: 'camera', keywords: ['photo', 'photography', 'studio', 'video', 'camera', 'media'] },
  { icon: 'calendar-check', keywords: ['event', 'management', 'wedding', 'party', 'function'] },
  { icon: 'calendar-heart', keywords: ['wedding', 'marriage', 'mandapam', 'decor', 'decoration'] },
  { icon: 'sparkles', keywords: ['beauty', 'salon', 'decoration', 'design', 'interior', 'art', 'creative'] },
  { icon: 'laptop', keywords: ['digital', 'marketing', 'software', 'it', 'computer', 'web', 'tech'] },
  { icon: 'trophy', keywords: ['sport', 'academy', 'cricket', 'football', 'fitness', 'gym'] },
  { icon: 'graduation-cap', keywords: ['education', 'academy', 'tuition', 'school', 'college', 'training'] },
  { icon: 'home', keywords: ['interior', 'real estate', 'property', 'home', 'furniture'] },
  { icon: 'hammer', keywords: ['construction', 'hardware', 'build', 'carpenter', 'renovation'] },
  { icon: 'wrench', keywords: ['repair', 'service', 'mechanic', 'maintenance', 'plumber'] },
  { icon: 'car', keywords: ['car', 'taxi', 'cab', 'auto', 'vehicle', 'rental'] },
  { icon: 'bus', keywords: ['bus', 'travel', 'tour', 'transport'] },
  { icon: 'truck', keywords: ['logistics', 'packers', 'movers', 'cargo', 'freight'] },
  { icon: 'utensils', keywords: ['food', 'restaurant', 'catering', 'hotel', 'cafe', 'tea'] },
  { icon: 'cake', keywords: ['bakery', 'sweet', 'cake', 'ice cream', 'pastry'] },
  { icon: 'shirt', keywords: ['clothing', 'fashion', 'textile', 'tailor', 'apparel'] },
  { icon: 'gem', keywords: ['jewel', 'gold', 'diamond', 'accessories'] },
  { icon: 'heart-pulse', keywords: ['health', 'medical', 'clinic', 'hospital', 'pharmacy', 'yoga'] },
  { icon: 'trees', keywords: ['garden', 'park', 'nursery', 'nature', 'environment'] },
  { icon: 'sprout', keywords: ['agri', 'farm', 'organic', 'seed', 'fertilizer'] },
  { icon: 'book-open', keywords: ['book', 'stationery', 'library', 'print', 'xerox'] },
  { icon: 'landmark', keywords: ['temple', 'spiritual', 'heritage', 'museum'] },
  { icon: 'palmtree', keywords: ['tour', 'resort', 'beach', 'holiday', 'vacation'] },
  { icon: 'award', keywords: ['club', 'association', 'community', 'ngo'] },
];

export function suggestIconsForCategory(name: string): MenuIconKey[] {
  const q = name.trim().toLowerCase();
  if (!q) return ['store', 'sparkles', 'briefcase', 'award', 'wrench', 'camera'];

  const matched: MenuIconKey[] = [];
  for (const entry of ICON_KEYWORDS) {
    if (entry.keywords.some((kw) => q.includes(kw) || kw.includes(q))) {
      if (!matched.includes(entry.icon)) matched.push(entry.icon);
    }
  }

  for (const fallback of ['store', 'sparkles', 'briefcase', 'award'] as MenuIconKey[]) {
    if (matched.length >= 6) break;
    if (!matched.includes(fallback)) matched.push(fallback);
  }
  return matched;
}
