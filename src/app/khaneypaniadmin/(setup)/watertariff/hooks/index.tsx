import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { AxiosError } from 'axios'
import { api } from '@/utils/instance'
import { Toast } from '@/components/Toast/toast'
import { IPaginationCrmResponse } from '@/types/IPaginationResponse'
import { getBackendBaseUrl } from '@/utils/backendUrl'
import { WaterTariffPayload, WaterTariffResponse } from '../types/IWaterTariff'

type ApiResponse = {
    Message?: string
}

export const WaterTariffEndpoints = {
    filter: `${getBackendBaseUrl()}/api/KhaneyPaniSetUp/FilterWaterTariff`,
    add: `${getBackendBaseUrl()}/api/KhaneyPaniSetUp/AddWaterTariff`,
    update: `${getBackendBaseUrl()}/api/KhaneyPaniSetUp/UpdateWaterTariff`,
    delete: `${getBackendBaseUrl()}/api/KhaneyPaniSetUp/DeleteWaterTariff`,
}

export const WaterTariffQueryKeys = {
    all: ['WaterTariff'],
}

const normalizeWaterTariffPayload = (data: WaterTariffPayload): WaterTariffPayload => ({
    name: String(data.name ?? '').trim(),
    effectiveFrom: String(data.effectiveFrom ?? '').trim(),
    minUnits: Number(data.minUnits),
    minCharge: Number(data.minCharge),
})

export const useGetAllWaterTariff = (queryParams: string) =>
    useQuery({
        queryKey: [...WaterTariffQueryKeys.all, queryParams],
        queryFn: async () => {
            const response = await api.get<
                IPaginationCrmResponse<WaterTariffResponse>
            >(`${WaterTariffEndpoints.filter}${queryParams}`)
            return response.data.Data
        },
        staleTime: 1000 * 60 * 5,
        retry: false,
    })

export const useAddWaterTariff = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (payload: WaterTariffPayload) => {
            const response = await api.post<ApiResponse>(
                WaterTariffEndpoints.add,
                normalizeWaterTariffPayload(payload),
            )
            return response.data
        },
        onSuccess: (response) => {
            Toast.success(response?.Message || 'Water tariff added successfully')
            queryClient.invalidateQueries({ queryKey: WaterTariffQueryKeys.all })
        },
        onError: (error: AxiosError<ApiResponse>) => {
            Toast.error(error.response?.data?.Message || 'Failed to add water tariff')
        },
    })
}

export const useUpdateWaterTariff = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async ({ id, payload }: { id: string; payload: WaterTariffPayload }) => {
            const response = await api.patch<ApiResponse>(
                `${WaterTariffEndpoints.update}/${id}`,
                normalizeWaterTariffPayload(payload),
            )
            return response.data
        },
        onSuccess: (response) => {
            Toast.success(response?.Message || 'Water tariff updated successfully')
            queryClient.invalidateQueries({ queryKey: WaterTariffQueryKeys.all })
        },
        onError: (error: AxiosError<ApiResponse>) => {
            Toast.error(error.response?.data?.Message || 'Failed to update water tariff')
        },
    })
}

export const useDeleteWaterTariff = () => {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (id: string) => {
            const response = await api.delete<ApiResponse>(
                `${WaterTariffEndpoints.delete}/${id}`,
            )
            return response.data
        },
        onSuccess: (response) => {
            Toast.success(response?.Message || 'Water tariff deleted successfully')
            queryClient.invalidateQueries({ queryKey: WaterTariffQueryKeys.all })
        },
        onError: (error: AxiosError<ApiResponse>) => {
            Toast.error(error.response?.data?.Message || 'Failed to delete water tariff')
        },
    })
}
