import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { AxiosError } from 'axios'
import { api } from '@/utils/instance'
import { Toast } from '@/components/Toast/toast'
import { IPaginationCrmResponse } from '@/types/IPaginationResponse'
import { ProgramTypePayload, ProgramTypeResponse } from '../types/IProgramType'

type ApiResponse = {
    Message?: string
}

export const ProgramTypeEndpoints = {
    filter: '/api/AcademicPrograms/FilterProgramType',
    add: '/api/AcademicPrograms/AddProgramType',
    update: '/api/AcademicPrograms/UpdateProgramType',
    delete: '/api/AcademicPrograms/DeleteProgramType',
}

export const ProgramTypeQueryKeys = {
    all: ['ProgramType'],
}

export const useGetAllProgramType = (queryParams?: string) =>
    useQuery({
        queryKey: [...ProgramTypeQueryKeys.all, queryParams],
        queryFn: async () => {
            const url = queryParams
                ? `${ProgramTypeEndpoints.filter}${queryParams}`
                : ProgramTypeEndpoints.filter
            const response = await api.get<
                IPaginationCrmResponse<ProgramTypeResponse>
            >(url)
            return response.data.Data
        },
        staleTime: 1000 * 60 * 5,
        retry: false,
    })

export const useAddProgramType = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (payload: ProgramTypePayload) => {
            const response = await api.post<ApiResponse>(
                ProgramTypeEndpoints.add,
                { name: String(payload.name ?? '').trim() },
            )
            return response.data
        },
        onSuccess: (response) => {
            Toast.success(response?.Message || 'Program Type added successfully')
            queryClient.invalidateQueries({ queryKey: ProgramTypeQueryKeys.all })
        },
        onError: (error: AxiosError<ApiResponse>) => {
            Toast.error(error.response?.data?.Message || 'Failed to add Program Type')
        },
    })
}

export const useUpdateProgramType = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ id, payload }: { id: string; payload: ProgramTypePayload }) => {
            const response = await api.patch<ApiResponse>(
                `${ProgramTypeEndpoints.update}/${id}`,
                { name: String(payload.name ?? '').trim() },
            )
            return response.data
        },
        onSuccess: (response) => {
            Toast.success(response?.Message || 'Program Type updated successfully')
            queryClient.invalidateQueries({ queryKey: ProgramTypeQueryKeys.all })
        },
        onError: (error: AxiosError<ApiResponse>) => {
            Toast.error(error.response?.data?.Message || 'Failed to update Program Type')
        },
    })
}

export const useDeleteProgramType = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (id: string) => {
            const response = await api.delete<ApiResponse>(
                `${ProgramTypeEndpoints.delete}/${id}`,
            )
            return response.data
        },
        onSuccess: (response) => {
            Toast.success(response?.Message || 'Program Type deleted successfully')
            queryClient.invalidateQueries({ queryKey: ProgramTypeQueryKeys.all })
        },
        onError: (error: AxiosError<ApiResponse>) => {
            Toast.error(error.response?.data?.Message || 'Failed to delete Program Type')
        },
    })
}
