'use client'

import { useForm } from 'react-hook-form'
import AddProgramTypeForm from '../components/AddProgramTypeForm'
import { ProgramTypePayload, ProgramTypeResponse } from '../types/IProgramType'

interface Props {
    visible: boolean
    onClose?: () => void
    programType?: ProgramTypeResponse | null
}

const AddProgramType = ({ visible, onClose, programType }: Props) => {
    const form = useForm<ProgramTypePayload>({
        defaultValues: { name: programType?.name ?? '' },
    })

    if (!visible) return null

    return (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 backdrop-blur-sm md:items-center">
            <div className="h-full max-h-[92vh] w-full max-w-[95vw] overflow-auto rounded-lg bg-[#FBFBFB] p-6 shadow-lg dark:bg-[#27272a] md:max-w-[85vw] lg:max-w-[75vw] xl:max-w-[70vw]">
                <AddProgramTypeForm
                    form={form}
                    onClose={() => onClose?.()}
                    programType={programType}
                />
            </div>
        </div>
    )
}

export default AddProgramType
