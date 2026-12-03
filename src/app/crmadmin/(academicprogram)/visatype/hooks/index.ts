import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { AxiosError } from 'axios'
import { api } from '@/utils/instance'
import { Toast } from '@/components/Toast/toast'
import { IPaginationCrmResponse } from '@/types/IPaginationResponse'
import { VisaTypePayload, VisaTypeResponse } from '../types/IVisaType'

type ApiResponse = {
    Message?: string
}

export const VisaTypeEndpoints = {
    filter: '/api/AcademicPrograms/FilterVisaType',
    add: '/api/AcademicPrograms/AddVisaType',
    update: '/api/AcademicPrograms/UpdateVisaType',
    delete: '/api/AcademicPrograms/DeleteVisaType',
}

export const VisaTypeQueryKeys = {
    all: ['VisaType'],
}

export const useGetAllVisaType = (queryParams?: string) =>
    useQuery({
        queryKey: [...VisaTypeQueryKeys.all, queryParams],
        queryFn: async () => {
            const url = queryParams
                ? `${VisaTypeEndpoints.filter}${queryParams}`
                : VisaTypeEndpoints.filter
            const response = await api.get<
                IPaginationCrmResponse<VisaTypeResponse>
            >(url)
            return response.data.Data
        },
        staleTime: 1000 * 60 * 5,
        retry: false,
    })

export const useAddVisaType = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (payload: VisaTypePayload) => {
            const response = await api.post<ApiResponse>(
                VisaTypeEndpoints.add,
                {
                    countryId: String(payload.countryId ?? '').trim(),
                    visaCode: String(payload.visaCode ?? '').trim(),
                    visaName: String(payload.visaName ?? '').trim(),
                },
            )
            return response.data
        },
        onSuccess: (response) => {
            Toast.success(response?.Message || 'Visa Type added successfully')
            queryClient.invalidateQueries({ queryKey: VisaTypeQueryKeys.all })
        },
        onError: (error: AxiosError<ApiResponse>) => {
            Toast.error(error.response?.data?.Message || 'Failed to add Visa Type')
        },
    })
}

export const useUpdateVisaType = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ id, payload }: { id: string; payload: VisaTypePayload }) => {
            const response = await api.patch<ApiResponse>(
                `${VisaTypeEndpoints.update}/${id}`,
                {
                    countryId: String(payload.countryId ?? '').trim(),
                    visaCode: String(payload.visaCode ?? '').trim(),
                    visaName: String(payload.visaName ?? '').trim(),
                },
            )
            return response.data
        },
        onSuccess: (response) => {
            Toast.success(response?.Message || 'Visa Type updated successfully')
            queryClient.invalidateQueries({ queryKey: VisaTypeQueryKeys.all })
        },
        onError: (error: AxiosError<ApiResponse>) => {
            Toast.error(error.response?.data?.Message || 'Failed to update Visa Type')
        },
    })
}

export const useDeleteVisaType = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (id: string) => {
            const response = await api.delete<ApiResponse>(
                `${VisaTypeEndpoints.delete}/${id}`,
            )
            return response.data
        },
        onSuccess: (response) => {
            Toast.success(response?.Message || 'Visa Type deleted successfully')
            queryClient.invalidateQueries({ queryKey: VisaTypeQueryKeys.all })
        },
        onError: (error: AxiosError<ApiResponse>) => {
            Toast.error(error.response?.data?.Message || 'Failed to delete Visa Type')
        },
    })
}
