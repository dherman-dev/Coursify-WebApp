const SAFE_SENTIMENT_LABELS = new Set(["positive", "negative", "neutral", "mixed"])
const MAX_COMMENT_TEXT_LENGTH = 5_000
const MAX_DISPLAY_FIELD_LENGTH = 200

function stripControlCharacters(value: string): string {
  return value.replace(/[\u0000-\u001F\u007F]/g, "")
}

export function sanitizeDisplayText(value: unknown, maxLength = MAX_COMMENT_TEXT_LENGTH): string {
  const normalized = stripControlCharacters(String(value ?? "")).trim()
  return normalized.length > maxLength ? `${normalized.slice(0, maxLength).trimEnd()}…` : normalized
}

export function sanitizeDisplayField(value: unknown): string {
  return sanitizeDisplayText(value, MAX_DISPLAY_FIELD_LENGTH)
}

export function sanitizeSentimentLabel(value: unknown): string {
  const normalized = sanitizeDisplayField(value).toLowerCase()
  return SAFE_SENTIMENT_LABELS.has(normalized) ? normalized : "neutral"
}

export function sanitizeRating(value: unknown): number {
  const rating = Number(value)
  if (!Number.isFinite(rating)) return 0
  return Math.min(5, Math.max(0, rating))
}

export function sanitizePositiveInteger(value: unknown): number {
  const count = Number(value)
  if (!Number.isFinite(count)) return 0
  return Math.max(0, Math.floor(count))
}

export function sanitizeExternalUrl(value: unknown): string {
  const raw = sanitizeDisplayField(value)
  if (!raw) return ""

  try {
    const url = new URL(raw)
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : ""
  } catch {
    return ""
  }
}
