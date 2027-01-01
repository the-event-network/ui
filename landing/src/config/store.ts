const HTTPS_PREFIX = "https://";
const HTTPS_PROTOCOL = "https:";

export function resolvePlayStoreUrl(
  rawValue: string | undefined,
): string | null {
  const candidate = rawValue?.trim();
  if (!candidate || !candidate.startsWith(HTTPS_PREFIX)) return null;
  try {
    const parsed = new URL(candidate);
    return parsed.protocol === HTTPS_PROTOCOL && parsed.hostname.length > 0
      ? parsed.toString()
      : null;
  } catch {
    return null;
  }
}
