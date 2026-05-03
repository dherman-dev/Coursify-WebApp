import type { CourseDataAvailability, CourseWithStats } from "@/types"

/** Grade/GPA data counts as full "data"; comments-only is a separate tier. */
export function computeDataAvailability(
  averageGpa: number | null | undefined,
  hasComments: boolean | null | undefined
): CourseDataAvailability {
  const numericAverageGpa = Number(averageGpa)
  if (Number.isFinite(numericAverageGpa) && numericAverageGpa > 0) return "data"
  if (hasComments === true) return "comments"
  return "none"
}

export function getCourseDataAvailability(course: CourseWithStats): CourseDataAvailability {
  return (
    course.dataAvailability ??
    computeDataAvailability(course.averageGPA, course.hasComments ?? false)
  )
}
