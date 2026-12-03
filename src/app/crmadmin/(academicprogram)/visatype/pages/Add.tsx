'use client'

import { useForm } from 'react-hook-form'
import AddVisaTypeForm from '../components/AddVisaTypeForm'
import { VisaTypePayload, VisaTypeResponse } from '../types/IVisaType'

interface Props {
    visible: boolean
    onClose?: () => void
    visaType?: VisaTypeResponse | null
}

const AddVisaType = ({ visible, onClose, visaType }: Props) => {
    const form = useForm<VisaTypePayload>({
        defaultValues: {
            countryId: visaType?.countryId ?? '',
            visaCode: visaType?.visaCode ?? '',
            visaName: visaType?.visaName ?? '',
        },
    })

    if (!visible) return null

    return (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 backdrop-blur-sm md:items-center">
            <div className="h-full max-h-[92vh] w-full max-w-[95vw] overflow-auto rounded-lg bg-[#FBFBFB] p-6 shadow-lg dark:bg-[#27272a] md:max-w-[85vw] lg:max-w-[75vw] xl:max-w-[70vw]">
                <AddVisaTypeForm
                    form={form}
                    onClose={() => onClose?.()}
                    visaType={visaType}
                />
            </div>
        </div>
    )
}

export default AddVisaType
