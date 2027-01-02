export type SupportedSocialPlatform =
  | 'instagram'
  | 'telegram'
  | 'linkedin'
  | 'youtube'
  | 'facebook'
  | 'x'
  | 'whatsapp'
  | 'snapchat'
  | 'pinterest'
  | 'threads'
  | 'website';

export interface SocialPlatformConfig {
  key: SupportedSocialPlatform;
  label: string;
  inputHint: string;
  prefixLabel: string;
  placeholder: string;
}

export const SOCIAL_PLATFORM_CONFIGS: readonly SocialPlatformConfig[] = [
  {
    key: 'instagram',
    label: 'Instagram',
    inputHint: 'Enter Instagram username or URL',
    prefixLabel: 'instagram.com/',
    placeholder: 'e.g. life_of_aravinth',
  },
  {
    key: 'telegram',
    label: 'Telegram',
    inputHint: 'Enter Telegram username or URL',
    prefixLabel: 't.me/',
    placeholder: 'e.g. aravinth',
  },
  {
    key: 'linkedin',
    label: 'LinkedIn',
    inputHint: 'Enter LinkedIn username or URL',
    prefixLabel: 'linkedin.com/in/',
    placeholder: 'e.g. aravinth',
  },
  {
    key: 'youtube',
    label: 'YouTube',
    inputHint: 'Enter YouTube @handle or URL',
    prefixLabel: 'youtube.com/',
    placeholder: 'e.g. @aravinth',
  },
  {
    key: 'facebook',
    label: 'Facebook',
    inputHint: 'Enter Facebook username or URL',
    prefixLabel: 'facebook.com/',
    placeholder: 'e.g. yourpage',
  },
  {
    key: 'x',
    label: 'X (Twitter)',
    inputHint: 'Enter X username or URL',
    prefixLabel: 'x.com/',
    placeholder: 'e.g. aravinth',
  },
  {
    key: 'whatsapp',
    label: 'WhatsApp',
    inputHint: 'Enter WhatsApp number or wa.me URL',
    prefixLabel: 'wa.me/',
    placeholder: 'e.g. 9842200000',
  },
  {
    key: 'snapchat',
    label: 'Snapchat',
    inputHint: 'Enter Snapchat username or URL',
    prefixLabel: 'snapchat.com/add/',
    placeholder: 'e.g. aravinth',
  },
  {
    key: 'pinterest',
    label: 'Pinterest',
    inputHint: 'Enter Pinterest username or URL',
    prefixLabel: 'pinterest.com/',
    placeholder: 'e.g. aravinth',
  },
  {
    key: 'threads',
    label: 'Threads',
    inputHint: 'Enter Threads @username or URL',
    prefixLabel: 'threads.net/@',
    placeholder: 'e.g. aravinth',
  },
  {
    key: 'website',
    label: 'Website',
    inputHint: 'Enter website domain or URL',
    prefixLabel: 'https://',
    placeholder: 'e.g. yoursite.in',
  },
];

export interface SocialLinkBuildResult {
  url: string;
  valid: boolean;
  error?: string;
}

const USERNAME_PATTERN = /^[a-zA-Z0-9._-]+$/;

function isFullUrl(val: string): boolean {
  return /^https?:\/\//i.test(val) || /^www\./i.test(val);
}

function normalizeFullUrl(val: string): string {
  return /^https?:\/\//i.test(val) ? val : `https://${val}`;
}

function isValidHttpUrl(val: string): boolean {
  try {
    const parsed = new URL(val);
    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      Boolean(parsed.hostname && parsed.hostname.includes('.'))
    );
  } catch {
    return false;
  }
}

export function buildSocialUrl(
  platform: string,
  rawInput: string | null | undefined
): SocialLinkBuildResult {
  const trimmed = typeof rawInput === 'string' ? rawInput.trim() : '';
  if (!trimmed) {
    return { url: '', valid: false };
  }

  const key = platform.toLowerCase();

  if (key === 'whatsapp') {
    if (isFullUrl(trimmed)) {
      const full = normalizeFullUrl(trimmed);
      return isValidHttpUrl(full)
        ? { url: full, valid: true }
        : { url: '', valid: false, error: 'Enter a valid WhatsApp link or phone number.' };
    }
    const digits = trimmed.replace(/[^\d]/g, '');
    if (digits.length < 10 || digits.length > 15) {
      return { url: '', valid: false, error: 'Enter a valid 10-15 digit WhatsApp number.' };
    }
    const normalizedDigits = digits.length === 10 ? `91${digits}` : digits;
    return { url: `https://wa.me/${normalizedDigits}`, valid: true };
  }

  if (key === 'website') {
    if (/\s/.test(trimmed)) {
      return { url: '', valid: false, error: 'Website URL cannot contain spaces.' };
    }
    const candidate = normalizeFullUrl(trimmed);
    return isValidHttpUrl(candidate)
      ? { url: candidate, valid: true }
      : { url: '', valid: false, error: 'Enter a valid website URL (e.g. yoursite.in).' };
  }

  // Handle manually pasted full URLs or domain-prefixed inputs
  if (
    isFullUrl(trimmed) ||
    /^(instagram\.com|t\.me|telegram\.me|linkedin\.com|youtube\.com|youtu\.be|facebook\.com|fb\.com|x\.com|twitter\.com|snapchat\.com|pinterest\.com|threads\.net)\//i.test(
      trimmed
    )
  ) {
    if (/\s/.test(trimmed)) {
      return { url: '', valid: false, error: 'URL cannot contain spaces.' };
    }
    const candidate = normalizeFullUrl(trimmed);
    return isValidHttpUrl(candidate)
      ? { url: candidate, valid: true }
      : { url: '', valid: false, error: 'Please enter a valid profile URL.' };
  }

  // Username / ID mode
  if (/\s/.test(trimmed)) {
    return { url: '', valid: false, error: 'Username cannot contain spaces.' };
  }

  const withoutAt = trimmed.replace(/^@+/, '').replace(/^\/+|\/+$/g, '');
  if (!withoutAt) {
    return { url: '', valid: false, error: 'Please enter a valid username.' };
  }

  switch (key) {
    case 'instagram': {
      if (!USERNAME_PATTERN.test(withoutAt)) {
        return { url: '', valid: false, error: 'Use letters, numbers, dots, or underscores.' };
      }
      return { url: `https://www.instagram.com/${withoutAt}/`, valid: true };
    }
    case 'telegram': {
      if (!/^[a-zA-Z0-9_]{3,64}$/.test(withoutAt)) {
        return { url: '', valid: false, error: 'Telegram username must be 3+ letters, numbers, or _.' };
      }
      return { url: `https://t.me/${withoutAt}`, valid: true };
    }
    case 'linkedin': {
      if (/^(in|company|school)\/[a-zA-Z0-9._-]+$/i.test(withoutAt)) {
        return { url: `https://www.linkedin.com/${withoutAt}/`, valid: true };
      }
      if (!USERNAME_PATTERN.test(withoutAt)) {
        return { url: '', valid: false, error: 'Enter a valid LinkedIn username or ID.' };
      }
      return { url: `https://www.linkedin.com/in/${withoutAt}/`, valid: true };
    }
    case 'youtube': {
      if (/^(c|channel|user)\/[a-zA-Z0-9._-]+$/i.test(withoutAt)) {
        return { url: `https://www.youtube.com/${withoutAt}`, valid: true };
      }
      if (!USERNAME_PATTERN.test(withoutAt)) {
        return { url: '', valid: false, error: 'Enter a valid YouTube @handle or channel ID.' };
      }
      return { url: `https://www.youtube.com/@${withoutAt}`, valid: true };
    }
    case 'facebook': {
      if (!USERNAME_PATTERN.test(withoutAt)) {
        return { url: '', valid: false, error: 'Enter a valid Facebook username or page ID.' };
      }
      return { url: `https://www.facebook.com/${withoutAt}`, valid: true };
    }
    case 'x': {
      if (!/^[a-zA-Z0-9_]{1,50}$/.test(withoutAt)) {
        return { url: '', valid: false, error: 'Enter a valid X username.' };
      }
      return { url: `https://x.com/${withoutAt}`, valid: true };
    }
    case 'snapchat': {
      if (!USERNAME_PATTERN.test(withoutAt)) {
        return { url: '', valid: false, error: 'Enter a valid Snapchat username.' };
      }
      return { url: `https://www.snapchat.com/add/${withoutAt}`, valid: true };
    }
    case 'pinterest': {
      if (!USERNAME_PATTERN.test(withoutAt)) {
        return { url: '', valid: false, error: 'Enter a valid Pinterest username.' };
      }
      return { url: `https://www.pinterest.com/${withoutAt}/`, valid: true };
    }
    case 'threads': {
      if (!USERNAME_PATTERN.test(withoutAt)) {
        return { url: '', valid: false, error: 'Enter a valid Threads username.' };
      }
      return { url: `https://www.threads.net/@${withoutAt}`, valid: true };
    }
    default: {
      const candidate = normalizeFullUrl(trimmed);
      return isValidHttpUrl(candidate)
        ? { url: candidate, valid: true }
        : { url: '', valid: false, error: 'Enter a valid profile URL.' };
    }
  }
}

export function sanitizeSocialLinksMap(
  links?: Record<string, string | null | undefined> | null
): Record<string, string> {
  const cleaned: Record<string, string> = {};
  if (!links || typeof links !== 'object') return cleaned;
  Object.entries(links).forEach(([k, v]) => {
    if (typeof v !== 'string' || !v.trim()) return;
    const res = buildSocialUrl(k, v);
    if (res.valid && res.url) {
      cleaned[k] = res.url;
    }
  });
  return cleaned;
}

export function hasAnySocialLinks(
  links?: Record<string, string | null | undefined> | null
): boolean {
  return Object.keys(sanitizeSocialLinksMap(links)).length > 0;
}

export function extractSocialLinksMap(source: {
  socialLinks?: unknown;
  dynamicFields?: { values?: { socialLinks?: unknown } } | null;
}): Record<string, string> {
  const out: Record<string, string> = {};

  const absorb = (raw: unknown) => {
    if (!raw) return;
    if (Array.isArray(raw)) {
      for (const item of raw) {
        if (item && typeof item === 'object') {
          const rec = item as { platform?: unknown; url?: unknown; isVisible?: unknown };
          if (rec.isVisible === false) continue;
          const p = typeof rec.platform === 'string' ? rec.platform.trim().toLowerCase() : '';
          const u = typeof rec.url === 'string' ? rec.url.trim() : '';
          if (p && u) {
            const key = p === 'twitter' ? 'x' : p;
            if (!out[key]) out[key] = u;
          }
        }
      }
      return;
    }
    if (typeof raw === 'object') {
      for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
        if (typeof v !== 'string' || !v.trim()) continue;
        const normKey = k.trim().toLowerCase() === 'twitter' ? 'x' : k.trim().toLowerCase();
        if (!out[normKey]) out[normKey] = v.trim();
      }
    }
  };

  absorb(source.socialLinks);
  absorb(source.dynamicFields?.values?.socialLinks);
  return sanitizeSocialLinksMap(out);
}
