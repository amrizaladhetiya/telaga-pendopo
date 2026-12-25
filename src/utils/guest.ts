/**
 * Safe plain-text guest name extraction from query string (?to=...).
 * Never injects HTML; strips control characters and normalizes excess whitespace.
 */

const MAX_GUEST_NAME_LENGTH = 84;

export function parseGuestNameFromUrl(
  search: string,
  fallbackName: string,
): { displayName: string; isPersonalized: boolean; isLong: boolean } {
  try {
    const params = new URLSearchParams(search);
    const raw = params.get('to') ?? params.get('kepada') ?? params.get('guest');
    if (!raw) {
      return {
        displayName: fallbackName,
        isPersonalized: false,
        isLong: fallbackName.length > 26,
      };
    }

    // Remove ASCII control chars and angle brackets to ensure clean plain text.
    const cleaned = raw
      .replace(/[\u0000-\u001F\u007F<>]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!cleaned) {
      return {
        displayName: fallbackName,
        isPersonalized: false,
        isLong: fallbackName.length > 26,
      };
    }

    const bounded =
      cleaned.length > MAX_GUEST_NAME_LENGTH
        ? `${cleaned.slice(0, MAX_GUEST_NAME_LENGTH - 1).trimEnd()}…`
        : cleaned;

    return {
      displayName: bounded,
      isPersonalized: true,
      isLong: bounded.length > 26,
    };
  } catch {
    return {
      displayName: fallbackName,
      isPersonalized: false,
      isLong: fallbackName.length > 26,
    };
  }
}

export function buildPersonalizedInviteUrl(baseOriginAndPath: string, guestName: string): string {
  const clean = guestName.replace(/\s+/g, ' ').trim();
  if (!clean) return baseOriginAndPath;
  const separator = baseOriginAndPath.includes('?') ? '&' : '?';
  return `${baseOriginAndPath}${separator}to=${encodeURIComponent(clean)}`;
}
