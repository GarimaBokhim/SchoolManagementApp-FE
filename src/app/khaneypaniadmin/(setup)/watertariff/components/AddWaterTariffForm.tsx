'use client'

import { useEffect } from 'react'
import { X } from 'lucide-react'
import { SubmitHandler, UseFormReturn } from 'react-hook-form'
import { ButtonElement } from '@/components/Buttons/ButtonElement'
import useErrorHandler from '@/components/helpers/ErrorHandling'
import { InputElement } from '@/components/Input/InputElement'
import { NepaliDatePicker } from '@/components/DatePicker/NepaliDatePicker'
import { Toast } from '@/components/Toast/toast'
import { useAddWaterTariff, useUpdateWaterTariff } from '../hooks'
import { WaterTariffPayload, WaterTariffResponse } from '../types/IWaterTariff'

type Props = {
    form: UseFormReturn<WaterTariffPayload>
    onClose: () => void
    waterTariff?: WaterTariffResponse | null
}

const AddWaterTariffForm = ({ form, onClose, waterTariff }: Props) => {
    const addWaterTariff = useAddWaterTariff()
    const updateWaterTariff = useUpdateWaterTariff()
    const { handleError, clearError } = useErrorHandler()

    useEffect(() => {
        form.register('effectiveFrom', { required: 'Effective From is required' })
        form.reset({
            name: waterTariff?.name ?? '',
            effectiveFrom: waterTariff?.effectiveFrom ?? '',
            minUnits: waterTariff?.minUnits ?? 0,
            minCharge: waterTariff?.minCharge ?? waterTariff?.minCharges ?? 0,
        })
    }, [form, waterTariff])

    const handleClose = () => {
        form.reset({
            name: '',
            effectiveFrom: '',
            minUnits: 0,
            minCharge: 0,
        })
        onClose()
    }

    const onSubmit: SubmitHandler<WaterTariffPayload> = async (data) => {
        clearError()

        try {
            const payload = {
                name: data.name,
                effectiveFrom: data.effectiveFrom,
                minUnits: Number(data.minUnits),
                minCharge: Number(data.minCharge),
            }

            if (waterTariff) {
                await updateWaterTariff.mutateAsync({ id: waterTariff.id, payload })
            } else {
                await addWaterTariff.mutateAsync(payload)
            }

            handleClose()
        } catch (error) {
            Toast.error(handleError(error))
        }
    }

    return (
        <div className="flex h-full w-full items-center justify-center">
            <div className="relative h-full w-full overflow-auto bg-white p-4 dark:bg-[#27272a] dark:text-white">
                <div className="mb-6 flex items-center justify-between">
                    <h1 className="text-xl font-semibold text-gray-800 dark:text-gray-50">
                        {waterTariff ? 'Edit Water Tariff' : 'Add Water Tariff'}
                    </h1>
                    <button
                        type="button"
                        onClick={handleClose}
                        className="text-2xl text-red-400 hover:text-red-500"
                        aria-label="Close"
                    >
                        <X strokeWidth={3} />
                    </button>
                </div>

                <form onSubmit={form.handleSubmit(onSubmit)}>
                    <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-2">
                        <InputElement
                            label="Name"
                            form={form}
                            name="name"
                            placeholder="Enter tariff name"
                            required
                        />
                        <NepaliDatePicker
                            form={form}
                            name="effectiveFrom"
                            label="Effective From"
                            value={form.watch('effectiveFrom')}
                            required
                        />
                        <InputElement
                            label="Minimum Units"
                            form={form}
                            name="minUnits"
                            inputType="number"
                            min={0}
                            required
                        />
                        <InputElement
                            label="Minimum Charge"
                            form={form}
                            name="minCharge"
                            inputType="number"
                            min={0}
                            required
                        />
                    </div>

                    <div className="mt-6 flex justify-center">
                        <ButtonElement
                            type="submit"
                            text={waterTariff ? 'Update' : 'Submit'}
                            disabled={addWaterTariff.isPending || updateWaterTariff.isPending}
                        />
                    </div>
                </form>
            </div>
        </div>
    )
}

export default AddWaterTariffForm
