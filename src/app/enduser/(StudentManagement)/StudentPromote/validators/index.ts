import type { CloseAcademicYearRequest } from '../types/IStudentPromote'

export const isValidCloseAcademicYearRequest = (
  payload: CloseAcademicYearRequest
) =>
  Boolean(payload.nextAcademicId) &&
  payload.studentPromoteDetails.length > 0 &&
  payload.studentPromoteDetails.every(
    (detail) => Boolean(detail.studentId) && Boolean(detail.classId)
  )
