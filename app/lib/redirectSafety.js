/**
 * Security helpers for internal return paths, external button links,
 * and server-side checkoutUrl redaction.
 */

const BLOCKED_RETURN_PREFIXES = [
  '/account/login',
  '/account/authorize',
  '/account/logout',
];

/**
 * Allows only same-site relative paths (starting with a single "/").
 * Rejects full URLs (https://evil.com), protocol-relative URLs (//evil.com),
 * backslashes, control characters, and auth loop routes.
 *
 * @param {string | null | undefined} raw
 * @param {string} [fallback]
 * @returns {string}
 */
export function sanitizeReturnTo(raw, fallback = '/account') {
  if (typeof raw !== 'string') return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;

  // Reject protocol-relative, backslash tricks, or control chars
  if (
    !trimmed.startsWith('/') ||
    trimmed.startsWith('//') ||
    trimmed.includes('\\') ||
    /[\u0000-\u001F\u007F]/.test(trimmed)
  ) {
    return fallback;
  }

  try {
    const parsed = new URL(trimmed, 'https://archandthread.local');
    if (parsed.origin !== 'https://archandthread.local') {
      return fallback;
    }

    const normalized = `${parsed.pathname}${parsed.search}${parsed.hash}`;
    if (
      BLOCKED_RETURN_PREFIXES.some((prefix) =>
        parsed.pathname.toLowerCase().startsWith(prefix),
      )
    ) {
      return fallback;
    }

    return normalized;
  } catch {
    return fallback;
  }
}

/**
 * Allows only same-site relative paths (starting with "/") or https:// URLs.
 * Returns null for anything else (javascript:, http://, data:, //evil.com, etc.).
 *
 * @param {string | null | undefined} raw
 * @returns {string | null}
 */
export function sanitizeButtonLink(raw) {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || /[\u0000-\u001F\u007F]/.test(trimmed)) return null;

  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//') || trimmed.includes('\\')) return null;
    try {
      const parsed = new URL(trimmed, 'https://archandthread.local');
      if (parsed.origin !== 'https://archandthread.local') return null;
      return `${parsed.pathname}${parsed.search}${parsed.hash}`;
    } catch {
      return null;
    }
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    return null;
  }

  return null;
}

/**
 * Strips checkoutUrl from a cart object before sending it to the client
 * when the visitor is not signed in.
 *
 * @template T
 * @param {T} cart
 * @param {boolean} isLoggedIn
 * @returns {T}
 */
export function stripCheckoutUrlIfLoggedOut(cart, isLoggedIn) {
  if (!cart || isLoggedIn) return cart;
  return {
    ...cart,
    checkoutUrl: null,
  };
}
