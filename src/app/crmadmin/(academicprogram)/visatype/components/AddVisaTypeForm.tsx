'use client'

import { useEffect } from 'react'
import { X } from 'lucide-react'
import { SubmitHandler, UseFormReturn } from 'react-hook-form'
import { ButtonElement } from '@/components/Buttons/ButtonElement'
import useErrorHandler from '@/components/helpers/ErrorHandling'
import { AppCombobox } from '@/components/Input/ComboBox'
import { InputElement } from '@/components/Input/InputElement'
import { Toast } from '@/components/Toast/toast'
import { useGetAllCountry } from '../../visarequirements/hooks'
import { useAddVisaType, useUpdateVisaType } from '../hooks'
import { VisaTypePayload, VisaTypeResponse } from '../types/IVisaType'

type Props = {
    form: UseFormReturn<VisaTypePayload>
    onClose: () => void
    visaType?: VisaTypeResponse | null
}

const AddVisaTypeForm = ({ form, onClose, visaType }: Props) => {
    const addVisaType = useAddVisaType()
    const updateVisaType = useUpdateVisaType()
    const { handleError, clearError } = useErrorHandler()
    const { data: countries } = useGetAllCountry()
    const countryId = form.watch('countryId')

    useEffect(() => {
        form.reset({
            countryId: visaType?.countryId ?? '',
            visaCode: visaType?.visaCode ?? '',
            visaName: visaType?.visaName ?? '',
        })
    }, [form, visaType])

    const handleClose = () => {
        form.reset({
            countryId: '',
            visaCode: '',
            visaName: '',
        })
        onClose()
    }

    const onSubmit: SubmitHandler<VisaTypePayload> = async (data) => {
        clearError()

        try {
            const payload = {
                countryId: data.countryId,
                visaCode: data.visaCode,
                visaName: data.visaName,
            }

            if (visaType) {
                await updateVisaType.mutateAsync({ id: visaType.id, payload })
            } else {
                await addVisaType.mutateAsync(payload)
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
                        {visaType ? 'Edit Visa Type' : 'Add Visa Type'}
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
                        <AppCombobox
                            label="Country"
                            name="countryId"
                            form={form}
                            value={countryId}
                            options={countries ?? []}
                            selected={countries?.find((country) => country.id === countryId) ?? null}
                            onSelect={(country) => {
                                form.setValue('countryId', country?.id ?? '', {
                                    shouldValidate: true,
                                    shouldDirty: true,
                                })
                            }}
                            getLabel={(country) => country?.name ?? ''}
                            getValue={(country) => country?.id ?? ''}
                            dropDownWidth="w-full"
                            dropdownPositionClass="absolute z-20"
                            required
                        />
                        <InputElement
                            label="Visa Code"
                            form={form}
                            name="visaCode"
                            placeholder="Enter Visa Code"
                            required
                        />
                        <InputElement
                            label="Visa Name"
                            form={form}
                            name="visaName"
                            placeholder="Enter Visa Name"
                            required
                        />
                    </div>
                    <div className="mt-6 flex justify-center">
                        <ButtonElement
                            type="submit"
                            text={visaType ? 'Update' : 'Submit'}
                            disabled={addVisaType.isPending || updateVisaType.isPending}
                        />
                    </div>
                </form>
            </div>
        </div>
    )
}

export default AddVisaTypeForm
