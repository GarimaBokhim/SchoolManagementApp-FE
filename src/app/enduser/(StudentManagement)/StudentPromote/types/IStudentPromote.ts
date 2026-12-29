export type PromoteDetail = {
  studentId: string
  classId: string
  classSectionId: string | null
}

export type ClosedAcademicYearResponse = {
  nextAcademicId: string
  studentPromoteDetails: PromoteDetail[]
}

export type PromotionItem = PromoteDetail & {
  studentName: string
  className: string
  sectionName: string
}

export type CloseAcademicYearRequest = {
  nextAcademicId: string
  studentPromoteDetails: PromoteDetail[]
}
