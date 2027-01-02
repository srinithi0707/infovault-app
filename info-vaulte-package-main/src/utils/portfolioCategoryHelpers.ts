export interface PortfolioMemoryItem {
  id: string;
  imageUrl?: string;
  title?: string;
  year?: string;
  description?: string;
}

export interface CompanyServiceItem {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string | null;
}

export function isCouplesCategory(category?: string | null): boolean {
  const c = (category || '').trim().toLowerCase();
  return c === 'couples' || c === 'love' || c === 'love / couples';
}

export function isFriendsOrTeamsCategory(
  category?: string | null,
  subProfileType?: string | null
): boolean {
  const c = (category || '').trim().toLowerCase();
  const s = (subProfileType || '').trim().toLowerCase();
  if (c === 'friends' || c === 'teams' || c === 'team / friends') {
    return s !== 'esports_team' && s !== 'sports_team';
  }
  return false;
}

export function isCompanyCategory(category?: string | null): boolean {
  const c = (category || '').trim().toLowerCase();
  return c === 'companies' || c === 'company';
}

export function isFamilyCategory(category?: string | null): boolean {
  const c = (category || '').trim().toLowerCase();
  return c === 'family';
}

export function isFitnessCategory(category?: string | null): boolean {
  const c = (category || '').trim().toLowerCase();
  return c === 'fitness persons' || c === 'fitness' || c === 'fitness-persons';
}

export function isLawyerCategory(category?: string | null): boolean {
  const c = (category || '').trim().toLowerCase();
  return c === 'lawyer' || c === 'lawyers' || c === 'advocate';
}

export function parseStartDateInput(raw?: string | null): Date | null {
  const s = (raw || '').trim();
  if (!s) return null;

  // Year only (e.g., "2018")
  if (/^\d{4}$/.test(s)) {
    const yr = Number(s);
    if (yr >= 1900 && yr <= new Date().getFullYear()) {
      return new Date(yr, 0, 1);
    }
    return null;
  }

  // DD/MM/YYYY or DD-MM-YYYY
  const dmy = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (dmy) {
    const day = Number(dmy[1]);
    const month = Number(dmy[2]) - 1;
    const year = Number(dmy[3]);
    const d = new Date(year, month, day);
    if (!Number.isNaN(d.getTime()) && d.getFullYear() === year) return d;
  }

  // ISO YYYY-MM-DD or YYYY-MM
  const parsed = new Date(s);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed;
  }
  return null;
}

export function calculateDurationFromStart(raw?: string | null): string | null {
  const start = parseStartDateInput(raw);
  if (!start) return null;

  const now = new Date();
  if (start > now) return '0 Years';

  // Year-only input: compute exact year difference
  if (/^\d{4}$/.test((raw || '').trim())) {
    const yrs = Math.max(0, now.getFullYear() - start.getFullYear());
    return `${yrs} ${yrs === 1 ? 'Year' : 'Years'}`;
  }

  let totalMonths =
    (now.getFullYear() - start.getFullYear()) * 12 +
    (now.getMonth() - start.getMonth());
  if (now.getDate() < start.getDate()) {
    totalMonths -= 1;
  }
  totalMonths = Math.max(0, totalMonths);
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;

  if (years === 0 && months === 0) return 'Less than 1 month';
  if (years === 0) return `${months} ${months === 1 ? 'Month' : 'Months'}`;
  if (months === 0) return `${years} ${years === 1 ? 'Year' : 'Years'}`;
  return `${years} ${years === 1 ? 'Year' : 'Years'}, ${months} ${months === 1 ? 'Month' : 'Months'}`;
}
