export const ALL_DISTRICTS_OPTION = 'ALL';

/**
 * Configurable launch locations for initial release (Shops, Services, Business Profiles).
 * Career Hub retains full TAMIL_NADU_DISTRICTS below.
 */
export const LAUNCH_LOCATIONS: string[] = [
  'Palani',
  'Madathukulam',
  'Udumalpet',
  'Pollachi',
];

export const LAUNCH_DISTRICTS: string[] = [
  ALL_DISTRICTS_OPTION,
  ...LAUNCH_LOCATIONS,
];

export function isAllowedLaunchLocation(location?: string | null): boolean {
  if (!location) return false;
  const norm = location.trim().toLowerCase();
  if (norm === 'udumalai') return true;
  return LAUNCH_LOCATIONS.some((loc) => loc.toLowerCase() === norm);
}

export const TAMIL_NADU_DISTRICTS: string[] = [...LAUNCH_DISTRICTS];
