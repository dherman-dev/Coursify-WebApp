import { describe, expect, it } from "vitest"
import {
  sanitizeDisplayField,
  sanitizeDisplayText,
  sanitizeExternalUrl,
  sanitizePositiveInteger,
  sanitizeRating,
  sanitizeSentimentLabel,
} from "@/lib/comment-safety"

describe("comment safety helpers", () => {
  it("normalizes display text without preserving control characters", () => {
    expect(sanitizeDisplayText("  useful\u0000 comment\n ")).toBe("useful comment")
    expect(sanitizeDisplayField("x".repeat(250))).toHaveLength(201)
  })

  it("allows only safe external http(s) URLs", () => {
    expect(sanitizeExternalUrl("https://example.com/path?q=1")).toBe("https://example.com/path?q=1")
    expect(sanitizeExternalUrl("http://example.com/")).toBe("http://example.com/")
    expect(sanitizeExternalUrl("javascript:alert(1)")).toBe("")
    expect(sanitizeExternalUrl("not a url")).toBe("")
  })

  it("clamps numeric fields and defaults unknown sentiment labels", () => {
    expect(sanitizeRating(6.5)).toBe(5)
    expect(sanitizeRating(-2)).toBe(0)
    expect(sanitizeRating("bad")).toBe(0)
    expect(sanitizePositiveInteger(4.9)).toBe(4)
    expect(sanitizePositiveInteger(-1)).toBe(0)
    expect(sanitizeSentimentLabel("Positive")).toBe("positive")
    expect(sanitizeSentimentLabel("<script>alert(1)</script>")).toBe("neutral")
  })
})
