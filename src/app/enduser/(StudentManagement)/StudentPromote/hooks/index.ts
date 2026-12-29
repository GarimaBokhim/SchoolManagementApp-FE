import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/utils/instance'
import {
  ClosedAcademicYearResponse,
  CloseAcademicYearRequest,
  PromoteDetail,
} from '../types/IStudentPromote'

const endpoint = '/api/Academics/ClosedAcademicYear'
const queryKey = ['ClosedAcademicYear']

const normalizeClosedAcademicYear = (
  data: unknown
): ClosedAcademicYearResponse => {
  const raw = (data ?? {}) as Record<string, unknown>
  const details =
    (raw.studentPromoteDetails ??
      raw.StudentPromoteDetails ??
      []) as Record<string, unknown>[]

  return {
    nextAcademicId: String(raw.nextAcademicId ?? raw.NextAcademicId ?? ''),
    studentPromoteDetails: Array.isArray(details)
      ? details.map((detail): PromoteDetail => {
          const classSectionValue =
            detail.classSectionId ?? detail.ClassSectionId
          return {
            studentId: String(detail.studentId ?? detail.StudentId ?? ''),
            classId: String(detail.classId ?? detail.ClassId ?? ''),
            classSectionId:
              classSectionValue == null || String(classSectionValue).trim() === ''
                ? null
                : String(classSectionValue),
          }
        })
      : [],
  }
}

export const useGetClosedAcademicYear = () => {
  return useQuery({
    queryKey,
    queryFn: async () => {
      const response = await api.get<unknown>(endpoint)
      return normalizeClosedAcademicYear(response.data)
    },
    retry: false,
  })
}

type CloseAcademicYearCallbacks = {
  onSuccess: () => void
  onError: (error: Error) => void
}

export const useCloseAcademicYear = ({
  onSuccess,
  onError,
}: CloseAcademicYearCallbacks) => {
  const queryClient = useQueryClient()

  return useMutation<unknown, Error, CloseAcademicYearRequest>({
    mutationFn: async (payload) => {
      const response = await api.post(endpoint, payload)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey })
      onSuccess()
    },
    onError,
  })
}
