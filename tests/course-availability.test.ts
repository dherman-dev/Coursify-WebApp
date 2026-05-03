import { describe, expect, it } from "vitest"
import { computeDataAvailability } from "@/lib/course-availability"

describe("course availability", () => {
  it("treats only positive finite GPA values as full data", () => {
    expect(computeDataAvailability(3.2, false)).toBe("data")
    expect(computeDataAvailability(Number.NaN, true)).toBe("comments")
    expect(computeDataAvailability(null, true)).toBe("comments")
    expect(computeDataAvailability(undefined, false)).toBe("none")
    expect(computeDataAvailability(-1, true)).toBe("comments")
  })
})
