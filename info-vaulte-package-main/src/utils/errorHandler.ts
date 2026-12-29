export type AppErrorKind =
  | 'offline'
  | 'server'
  | 'data'
  | 'validation'
  | 'unexpected';

export interface AppErrorInfo {
  kind: AppErrorKind;
  heading: string;
  message: string;
  secondaryMessage?: string;
  retryable: boolean;
}

export interface TaggedApiError extends Error {
  status?: number;
  code?: string;
  kind?: AppErrorKind;
}

const TECHNICAL_PATTERNS = [
  /fetch failed/i,
  /network request failed/i,
  /failed to fetch/i,
  /networkerror/i,
  /econnrefused/i,
  /econnreset/i,
  /etimedout/i,
  /enotfound/i,
  /ehostunreach/i,
  /socket hang up/i,
  /internal server error/i,
  /prisma/i,
  /postgres/i,
  /sqlstate/i,
  /database/i,
  /stack/i,
  /syntaxerror/i,
  /json parse/i,
  /unexpected token/i,
  /localhost/i,
  /10\.0\.2\.2/i,
  /:\d{4,5}\//i,
];

function isTechnicalMessage(msg: string): boolean {
  return TECHNICAL_PATTERNS.some((re) => re.test(msg));
}

export function logTechnicalError(scope: string, err: unknown): void {
  const tagged = err as TaggedApiError | undefined;
  const rawMessage =
    err instanceof Error
      ? err.message
      : typeof err === 'string'
        ? err
        : '';
  const lower = rawMessage.toLowerCase();
  // Skip noisy logs for expected auth-refresh 401s or user/unmount-canceled requests
  if (tagged?.status === 401 || lower.includes('canceled') || lower.includes('cancelled')) {
    return;
  }
  if (typeof __DEV__ !== 'undefined' && __DEV__) {
    console.warn(`[InfoVault:${scope}]`, rawMessage || err);
  }
}

export function classifyAppError(
  err: unknown,
  context: 'load' | 'action' = 'action'
): AppErrorInfo {
  const tagged = err as TaggedApiError | undefined;
  const rawMessage =
    err instanceof Error
      ? err.message
      : typeof err === 'string'
        ? err
        : '';
  const lower = rawMessage.toLowerCase();
  const status = typeof tagged?.status === 'number' ? tagged.status : undefined;

  if (
    tagged?.kind === 'offline' ||
    lower.includes('offline') ||
    lower.includes('internet connection') ||
    lower.includes('network request failed') ||
    lower.includes('failed to fetch') ||
    lower.includes('err_network') ||
    lower.includes('networkerror')
  ) {
    return {
      kind: 'offline',
      heading: "You're Offline!",
      message: 'Please check your internet connection and try again.',
      retryable: true,
    };
  }

  if (
    tagged?.kind === 'server' ||
    (status !== undefined && status >= 500) ||
    lower.includes('timed out') ||
    lower.includes('timeout') ||
    lower.includes('aborterror') ||
    lower.includes('canceled') ||
    lower.includes('cancelled') ||
    lower.includes('econnrefused') ||
    lower.includes('econnreset') ||
    lower.includes('fetch failed') ||
    lower.includes('connection refused') ||
    lower.includes('internal server') ||
    lower.includes('prisma') ||
    lower.includes('database') ||
    lower.includes('service unavailable') ||
    lower.includes('bad gateway')
  ) {
    return {
      kind: 'server',
      heading: 'Sorry for the interruption!',
      message: "We're experiencing a temporary issue. Please try again shortly.",
      secondaryMessage: 'Please try again in a moment.',
      retryable: true,
    };
  }

  if (
    status !== undefined &&
    status >= 400 &&
    status < 500 &&
    status !== 404 &&
    rawMessage.trim().length > 0 &&
    !isTechnicalMessage(rawMessage)
  ) {
    return {
      kind: 'validation',
      heading: 'Unable to Complete',
      message: rawMessage.trim(),
      retryable: false,
    };
  }

  if (context === 'load' || status === 404 || tagged?.kind === 'data') {
    return {
      kind: 'data',
      heading: 'Unable to Load Data',
      message: "We couldn't load the information right now.",
      secondaryMessage: 'Please try again in a moment.',
      retryable: true,
    };
  }

  if (rawMessage.trim().length > 0 && !isTechnicalMessage(rawMessage)) {
    return {
      kind: 'validation',
      heading: 'Notice',
      message: rawMessage.trim(),
      retryable: true,
    };
  }

  return {
    kind: 'unexpected',
    heading: 'Oops! Something went wrong.',
    message: "We couldn't complete your request. Please try again.",
    retryable: true,
  };
}

export function getUserFriendlyErrorMessage(
  err: unknown,
  context: 'load' | 'action' = 'action'
): string {
  const info = classifyAppError(err, context);
  if (info.kind === 'validation') {
    return info.message;
  }
  return info.secondaryMessage
    ? `${info.message} ${info.secondaryMessage}`
    : info.message;
}
