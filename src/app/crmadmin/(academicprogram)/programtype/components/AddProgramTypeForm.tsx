'use client'

import { useEffect } from 'react'
import { X } from 'lucide-react'
import { SubmitHandler, UseFormReturn } from 'react-hook-form'
import { ButtonElement } from '@/components/Buttons/ButtonElement'
import useErrorHandler from '@/components/helpers/ErrorHandling'
import { InputElement } from '@/components/Input/InputElement'
import { Toast } from '@/components/Toast/toast'
import { useAddProgramType, useUpdateProgramType } from '../hooks'
import { ProgramTypePayload, ProgramTypeResponse } from '../types/IProgramType'

type Props = {
    form: UseFormReturn<ProgramTypePayload>
    onClose: () => void
    programType?: ProgramTypeResponse | null
}

const AddProgramTypeForm = ({ form, onClose, programType }: Props) => {
    const addProgramType = useAddProgramType()
    const updateProgramType = useUpdateProgramType()
    const { handleError, clearError } = useErrorHandler()

    useEffect(() => {
        form.reset({ name: programType?.name ?? '' })
    }, [form, programType])

    const handleClose = () => {
        form.reset({ name: '' })
        onClose()
    }

    const onSubmit: SubmitHandler<ProgramTypePayload> = async (data) => {
        clearError()

        try {
            if (programType) {
                await updateProgramType.mutateAsync({
                    id: programType.id,
                    payload: { name: data.name },
                })
            } else {
                await addProgramType.mutateAsync({ name: data.name })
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
                        {programType ? 'Edit Program Type' : 'Add Program Type'}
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
                    <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
                        <InputElement
                            label="Name"
                            form={form}
                            name="name"
                            placeholder="Enter Program Type name"
                            required
                        />
                    </div>
                    <div className="mt-6 flex justify-center">
                        <ButtonElement
                            type="submit"
                            text={programType ? 'Update' : 'Submit'}
                            disabled={addProgramType.isPending || updateProgramType.isPending}
                        />
                    </div>
                </form>
            </div>
        </div>
    )
}

export default AddProgramTypeForm
