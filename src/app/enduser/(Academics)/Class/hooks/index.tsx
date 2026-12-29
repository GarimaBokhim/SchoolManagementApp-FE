import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/utils/instance'
import { IPaginationResponse } from '@/types/IPaginationResponse'
import { IClass } from '../types/IClass'
const ClassEndPoints = {
  getAllClass: '/api/Academics/all-SchoolClass',
  createClass: '/api/Academics/AddSchoolClass',
  removeClass: '/api/Academics/DeleteClass',
  updateClass: '/api/Academics/UpdateSchoolClass',
  getClassById: '/api/Academics/SchoolClass',
  filterClassByDate: '/api/Academics/FilterSchoolClass',
  filterSection: '/api/Academics/FilterSection',
  assignClassSection: '/api/Academics/AssignClassSection',
}

const queryKey = 'Class'
const filteredClassQuery = 'FilteredClass'

export type SectionOption = {
  id: string
  name: string
}

type SectionsResponse = {
  Items: SectionOption[]
}

type AssignClassSectionRequest = {
  classId: string
  sectionId: string
}

type ClassRequest = {
  name: string
  classSymbol: number
  subjects?: classsubjects[]
}
type classsubjects = {
  name: string
  code: string
  creditHours: number
  description: string
}

export const useAddClass = () => {
  const queryClient = useQueryClient()
  return useMutation<IClass, Error, ClassRequest>({
    mutationFn: async (data: ClassRequest): Promise<IClass> => {
      const response = await api.post(ClassEndPoints.createClass, data)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey] })
      queryClient.invalidateQueries({ queryKey: [filteredClassQuery] })
    },
    onError: (error) => {
      console.error('Error adding Class:', error)
    },
  })
}

export const useRemoveClass = () => {
  const queryClient = useQueryClient()
  return useMutation<IClass, Error, string | undefined>({
    mutationFn: async (Id: string | undefined): Promise<IClass> => {
      if (!Id) {
        throw new Error('Id is required to remove a Class')
      }
      const response = await api.delete(`${ClassEndPoints.removeClass}/${Id}`)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey] })
      queryClient.invalidateQueries({ queryKey: [filteredClassQuery] })
    },
  })
}

export const useEditClass = () => {
  const queryClient = useQueryClient()
  return useMutation<
    IClass,
    Error,
    { id: string | unknown; data: ClassRequest }
  >({
    mutationFn: async ({ id, data }): Promise<IClass> => {
      if (!id) {
        throw new Error('Ïd is required to edit Class')
      }
      const response = await api.patch(
        `${ClassEndPoints.updateClass}/${id}`,
        data
      )
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [filteredClassQuery] })
      queryClient.invalidateQueries({ queryKey: [queryKey] })
    },
  })
}

export const useGetClassById = (ClassId: string) => {
  return useQuery({
    queryKey: [queryKey, ClassId],
    queryFn: async (): Promise<IClass> => {
      if (!ClassId) {
        throw new Error('Id is required to get a Class')
      }
      const response = await api.get<IClass>(
        `${ClassEndPoints.getClassById}/${ClassId}`
      )
      return response.data
    },
    enabled: !!ClassId,
    retry: false,
  })
}

export const useGetAllClass = (params?: string) => {
  return useQuery({
    queryKey: [queryKey, params],
    queryFn: async () => {
      const url = params
        ? `${ClassEndPoints.getAllClass}${params}`
        : `${ClassEndPoints.getAllClass}`
      const response = await api.get<IPaginationResponse<IClass>>(url)
      return (
        response.data ?? {
          data: [],
          PageIndex: 0,
          isPagination: 1,
          pageSize: 10,
        }
      )
    },
    refetchOnWindowFocus: false,
    retry: false,
  })
}

export const useFilterClassByDate = (params?: string) => {
  return useQuery({
    queryKey: [filteredClassQuery, params, queryKey],
    queryFn: async () => {
      const url = params
        ? `${ClassEndPoints.filterClassByDate}${params}`
        : ClassEndPoints.filterClassByDate
      const response = await api.get<IPaginationResponse<IClass>>(url)
      return response.data
    },
    retry: false,
  })
}

export const useGetAllSections = () => {
  return useQuery({
    queryKey: ['Sections', 'FilterSection'],
    queryFn: async (): Promise<SectionsResponse> => {
      const response = await api.get<SectionsResponse>(
        ClassEndPoints.filterSection
      )
      return response.data
    },
    retry: false,
  })
}

export const useAssignClassSection = () => {
  const queryClient = useQueryClient()

  return useMutation<unknown, Error, AssignClassSectionRequest>({
    mutationFn: async (data) => {
      const response = await api.post(ClassEndPoints.assignClassSection, data)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['SectionsByClass'] })
    },
  })
}
