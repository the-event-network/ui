const BASE64_ALPHABET =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

/**
 * Decode a base64url string into raw bytes without relying on `window.atob`,
 * which is not available on native.
 */
function base64UrlToBytes(input: string): Uint8Array {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const bytes: number[] = [];
  let buffer = 0;
  let bits = 0;

  for (const char of normalized) {
    if (char === "=") break;
    const value = BASE64_ALPHABET.indexOf(char);
    if (value === -1) continue;
    buffer = (buffer << 6) | value;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((buffer >> bits) & 0xff);
    }
  }

  return new Uint8Array(bytes);
}

/** Decode UTF-8 bytes into a JS string without TextDecoder. */
function bytesToUtf8(bytes: Uint8Array): string {
  let result = "";
  let index = 0;

  while (index < bytes.length) {
    const first = bytes[index++];

    if (first < 0x80) {
      result += String.fromCharCode(first);
      continue;
    }

    if (first < 0xe0) {
      if (index >= bytes.length) return "";
      const second = bytes[index++];
      result += String.fromCharCode(((first & 0x1f) << 6) | (second & 0x3f));
      continue;
    }

    if (first < 0xf0) {
      if (index + 1 >= bytes.length) return "";
      const second = bytes[index++];
      const third = bytes[index++];
      result += String.fromCharCode(
        ((first & 0x0f) << 12) | ((second & 0x3f) << 6) | (third & 0x3f),
      );
      continue;
    }

    if (first < 0xf8) {
      if (index + 2 >= bytes.length) return "";
      const second = bytes[index++];
      const third = bytes[index++];
      const fourth = bytes[index++];
      const codePoint =
        ((first & 0x07) << 18) |
        ((second & 0x3f) << 12) |
        ((third & 0x3f) << 6) |
        (fourth & 0x3f);
      const surrogate = codePoint - 0x10000;
      result += String.fromCharCode(
        0xd800 + (surrogate >> 10),
        0xdc00 + (surrogate & 0x3ff),
      );
      continue;
    }

    return "";
  }

  return result;
}

export function decodeJwtPayload<T = Record<string, unknown>>(
  token: string,
): T | null {
  if (!token || typeof token !== "string") return null;

  const parts = token.split(".");
  if (parts.length < 2) return null;

  try {
    const payload = bytesToUtf8(base64UrlToBytes(parts[1]));
    if (!payload) return null;
    return JSON.parse(payload) as T;
  } catch {
    return null;
  }
}

/**
 * Returns true when the token is missing, malformed, has no numeric `exp`, or
 * is already past its expiry. Fails closed so a broken token never grants a
 * session.
 */
export function isTokenExpired(token: string): boolean {
  const payload = decodeJwtPayload<{ exp?: unknown }>(token);
  if (!payload) return true;

  const exp = payload.exp;
  if (typeof exp !== "number" || !Number.isFinite(exp)) return true;

  return exp * 1000 <= Date.now();
}
