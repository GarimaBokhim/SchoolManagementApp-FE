'use client'

import { useForm } from 'react-hook-form'
import AddWaterTariffForm from '../components/AddWaterTariffForm'
import { WaterTariffPayload, WaterTariffResponse } from '../types/IWaterTariff'

interface Props {
    visible: boolean
    onClose?: () => void
    waterTariff?: WaterTariffResponse | null
}

const AddWaterTariff = ({ visible, onClose, waterTariff }: Props) => {
    const form = useForm<WaterTariffPayload>({
        defaultValues: {
            name: waterTariff?.name ?? '',
            effectiveFrom: waterTariff?.effectiveFrom ?? '',
            minUnits: waterTariff?.minUnits ?? 0,
            minCharge: waterTariff?.minCharge ?? waterTariff?.minCharges ?? 0,
        },
    })

    if (!visible) return null

    return (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 backdrop-blur-sm md:items-center">
            <div className="h-full max-h-[92vh] w-full max-w-[95vw] overflow-auto rounded-lg bg-[#FBFBFB] p-6 shadow-lg dark:bg-[#27272a] md:max-w-[85vw] lg:max-w-[75vw] xl:max-w-[70vw]">
                <AddWaterTariffForm
                    form={form}
                    onClose={() => onClose?.()}
                    waterTariff={waterTariff}
                />
            </div>
        </div>
    )
}

export default AddWaterTariff
