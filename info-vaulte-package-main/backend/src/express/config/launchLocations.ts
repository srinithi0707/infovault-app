export const ALL_DISTRICTS_OPTION = 'ALL';

export const LAUNCH_LOCATIONS = ['Palani', 'Madathukulam', 'Udumalpet', 'Pollachi'] as const;

export function isAllDistrict(district?: string | null): boolean {
  if (!district) return true;
  const d = district.trim().toLowerCase();
  return !d || d === 'all' || d === 'all districts' || d === 'all tamil nadu';
}

export function isAllowedLaunchLocation(district?: string | null): boolean {
  if (!district) return false;
  const norm = district.trim().toLowerCase();
  if (norm === 'udumalai') return true;
  return LAUNCH_LOCATIONS.some((loc) => loc.toLowerCase() === norm);
}

export function canonicalLaunchLocation(district: string): string | null {
  const norm = district.trim().toLowerCase();
  if (norm === 'udumalai') return 'Udumalpet';
  const match = LAUNCH_LOCATIONS.find((loc) => loc.toLowerCase() === norm);
  return match ?? null;
}
