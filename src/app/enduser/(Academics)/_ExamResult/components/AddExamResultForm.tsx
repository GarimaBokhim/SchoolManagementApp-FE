/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'
import {
  FieldPath,
  SubmitHandler,
  UseFormReturn,
  useFieldArray,
  useWatch,
} from 'react-hook-form'
import { InputElement } from '@/components/Input/InputElement'
import { ButtonElement } from '@/components/Buttons/ButtonElement'
import { Toast } from '@/components/Toast/toast'
import { X } from 'lucide-react'
import { IExamResult } from '../types/IExamResults'
import { AssessmentOption, useAddExamResult, useGetAssessmentTypes } from '../hooks'
import toast from 'react-hot-toast'
import useErrorHandler from '@/components/helpers/ErrorHandling'
import { AppCombobox } from '@/components/Input/ComboBox'
import { ChangeEvent, useEffect, useState } from 'react'
import { useGetAllExams } from '../../Exam/hooks'
import { useGetStudentByClass } from '@/app/enduser/(StudentManagement)/Student/hooks'
import { useGetSubjectByClassId } from '../../Subject/hooks'
import { useGetAllClass } from '../../Class/hooks'

type Props = {
  form: UseFormReturn<IExamResult>
  onClose: () => void
}

type MarksValidationError = {
  field: FieldPath<IExamResult>
  message: string
}

const validateMarks = (
  marks: IExamResult['marksObtained'] | undefined
): MarksValidationError[] => {
  const errors: MarksValidationError[] = []

  marks?.forEach((item, index) => {
    const fields = [
      {
        name: 'thMarksObtaineds',
        label: 'Theoretical Marks',
        value: Number(item.thMarksObtaineds),
        max: 75,
      },
      {
        name: 'prMarksObtaineds',
        label: 'Practical Marks',
        value: Number(item.prMarksObtaineds),
        max: 25,
      },
    ] as const

    fields.forEach(({ name, label, value, max }) => {
      if (value > max) {
        errors.push({
          field: `marksObtained.${index}.${name}` as FieldPath<IExamResult>,
          message: `${label} cannot exceed ${max}.`,
        })
      }
    })
  })

  return errors
}

const AddExamResultForm = ({ form, onClose }: Props) => {
  const addExamResult = useAddExamResult()
  const { handleError, clearError } = useErrorHandler()
  const { data: allClass } = useGetAllClass()
  const { data: assessmentTypes = [] } = useGetAssessmentTypes()
  const { control } = form
  const marks = useWatch({ control, name: 'marksObtained' })

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'marksObtained',
  })

  const [selectedExamId, setSelectedExamId] = useState<string | null>(null)
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null)
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<{ [key: number]: string | null }>({})
  const [selectedFullMarks, setSelectedFullMarks] = useState<{ [key: number]: number | undefined }>({})
  const [selectedClassId, setSelectedClassId] = useState<string | undefined>(undefined)
  const [assessmentMarks, setAssessmentMarks] = useState<IExamResult['assessmentMarks']>([])
  const [assessmentDrafts, setAssessmentDrafts] = useState<Record<string, string>>({})

  const { data: allExam } = useGetAllExams()
  const { data: allStudents } = useGetStudentByClass(selectedClassId || '')
  const { data: allSubject } = useGetSubjectByClassId(selectedClassId, selectedExamId ?? undefined)

  useEffect(() => {
    if (!marks) return

    const errors = new Map(
      validateMarks(marks).map(({ field, message }) => [field, message])
    )

    marks.forEach((_, index) => {
      const fields = ['thMarksObtaineds', 'prMarksObtaineds'] as const
      fields.forEach((field) => {
        const path = `marksObtained.${index}.${field}` as FieldPath<IExamResult>
        const message = errors.get(path)

        if (message) {
          form.setError(path, { type: 'manual', message })
        } else if (
          form.getFieldState(path, form.formState).error?.type === 'manual'
        ) {
          form.clearErrors(path)
        }
      })
    })
  }, [form, marks])

  // Auto-populate subject rows when subjects load after exam selection
  useEffect(() => {
    if (!allSubject || allSubject.length === 0) {
      remove()
      setSelectedSubjectIds({})
      setSelectedFullMarks({})
      return
    }

    remove()

    const newSubjectIds: { [key: number]: string | null } = {}
    const newFullMarks: { [key: number]: number | undefined } = {}

    allSubject.forEach((subject, index) => {
      newSubjectIds[index] = subject.id
      newFullMarks[index] = subject.fullMarks
    })

    setSelectedSubjectIds(newSubjectIds)
    setSelectedFullMarks(newFullMarks)

    allSubject.forEach((subject) => {
      append({
        subjectId: subject.id,
        prMarksObtaineds: 0,
        thMarksObtaineds: 0,
        fullMarks: subject.fullMarks,
      })
    })
  }, [allSubject])

  const handleClose = () => {
    form.reset()
    setSelectedClassId(undefined)
    setSelectedExamId(null)
    setSelectedStudentId(null)
    setSelectedSubjectIds({})
    setSelectedFullMarks({})
    setAssessmentMarks([])
    setAssessmentDrafts({})
    remove()
    onClose()
  }

  const onSubmit: SubmitHandler<IExamResult> = async (data) => {
    const markErrors = validateMarks(data.marksObtained)
    if (markErrors.length) {
      markErrors.forEach(({ field, message }) => {
        form.setError(field, { type: 'manual', message })
      })
      return
    }

    clearError()
    try {
      const transformedData = {
        examId: data.examId,
        studentId: data.studentId,
        remarks: data.remarks,
        marksObtained: data.marksObtained.map(item => ({
          subjectId: item.subjectId,
          prMarksObtaineds: item.prMarksObtaineds,
          thMarksObtaineds: item.thMarksObtaineds,
          fullMarks: item.fullMarks
        })),
        assessmentMarks: (assessmentMarks ?? []).filter(mark => data.marksObtained.some(item => item.subjectId === mark.subjectId))
      }
      await toast.promise(addExamResult.mutateAsync(transformedData as any), {
        loading: 'Adding ExamResult...',
        success: 'Successfully added ExamResult',
      })
      handleClose()
    } catch (error) {
      const errorMsg = handleError(error)
      Toast.error(errorMsg)
    }
  }

  return (
    <div className="inset-0 flex items-center justify-center w-full h-full">
      <div className="w-full h-full bg-white dark:bg-[#27272a] p-4 overflow-auto relative dark:text-white">
        <fieldset>
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-xl font-semibold text-gray-800 dark:text-gray-50">
              Add Exam Result
            </h1>
            <button
              type="button"
              onClick={handleClose}
              className="text-red-400 text-2xl hover:text-red-500"
            >
              <X strokeWidth={3} />
            </button>
          </div>

          <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <AppCombobox
                dropDownWidth="w-[25rem]"
                label="Exam"
                name="examId"
                form={form}
                dropdownPositionClass="absolute"
                value={selectedExamId}
                options={allExam?.Items ?? []}
                selected={allExam?.Items?.find((e) => e.id === selectedExamId) || null}
                onSelect={(exam) => {
                  const id = exam?.id ?? ''
                  const classId = exam?.classId ?? undefined

                  setSelectedExamId(id)
                  setSelectedClassId(classId)
                  form.setValue('examId', id)

                  // Reset student when exam changes
                  setSelectedStudentId(null)
                  form.setValue('studentId', '')
                }}
                getLabel={(e) => e?.name ?? ''}
                getValue={(e) => e?.id ?? ''}
              />

              <AppCombobox
                dropDownWidth="w-[25rem]"
                label="Student Name"
                name="studentId"
                form={form}
                dropdownPositionClass="absolute"
                value={selectedStudentId}
                options={allStudents?.Items ?? []}
                selected={allStudents?.Items.find((s) => s.id === selectedStudentId) || null}
                onSelect={(student) => {
                  const id = student?.id ?? ''
                  setSelectedStudentId(id)
                  form.setValue('studentId', id)
                }}
                getLabel={(s) => `${s?.firstName ?? ''} ${s?.lastName ?? ''}`.trim()}
                getValue={(s) => s?.id ?? ''}
                renderOptionExtra={(s) => (
                  <div>
                    {allClass?.Items.find((i) => i.id === s?.classId)?.name}
                  </div>
                )}
              />

              <InputElement
                label="Remark"
                form={form}
                name="remarks"
                type="string"
                placeholder="Enter remark"
              />
            </div>

            <div className="mt-10">
              <h2 className="text-lg font-semibold mb-3">Subject Marks</h2>

              {fields.map((field, index: number) => (
                <div
                  key={field.id}
                  className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border rounded-md mb-4 relative"
                >
                  <AppCombobox
                    dropDownWidth="w-[25rem]"
                    label="Subject"
                    name={`marksObtained.${index}.subjectId`}
                    form={form}
                    dropdownPositionClass="absolute"
                    value={selectedSubjectIds[index] ?? ''}
                    options={(allSubject ?? []).filter((subj) => {
                      const currentId = selectedSubjectIds[index]
                      const selectedIds = Object.values(selectedSubjectIds)
                      return subj.id === currentId || !selectedIds.includes(subj.id)
                    })}
                    selected={allSubject?.find((subj) => subj.id === selectedSubjectIds[index]) || null}
                    onSelect={(subject) => {
                      const id = subject?.id ?? ''
                      const fullMarksValue = subject?.fullMarks ?? 0
                      form.setValue(`marksObtained.${index}.subjectId`, id, { shouldValidate: true })
                      form.setValue(`marksObtained.${index}.fullMarks`, fullMarksValue, { shouldValidate: true })
                      form.setValue(`marksObtained.${index}.prMarksObtaineds`, 0, { shouldValidate: true })
                      form.setValue(`marksObtained.${index}.thMarksObtaineds`, 0, { shouldValidate: true })
                      setSelectedFullMarks((prev) => ({ ...prev, [index]: fullMarksValue }))
                      setSelectedSubjectIds((prev) => ({ ...prev, [index]: id }))
                    }}
                    getLabel={(s) => s?.subjectName ?? ''}
                    getValue={(s) => s?.id ?? ''}
                  />

                  <div className="mt-1">

                    <InputElement
                      label="Theoretical Marks"
                      form={form}
                      name={`marksObtained.${index}.thMarksObtaineds`}
                      type="number"
                      step="0.01"
                      min={0}
                      max={75}
                      placeholder="0.00"
                      required
                    />
                  </div>

                  {selectedSubjectIds[index] && (
                    <div className="md:col-span-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-zinc-700 dark:bg-zinc-800/50">
                      <div className="mb-3 flex items-center justify-between gap-3">
                        <div>
                          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Assessment marks</h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400">Add the assessment components for this subject.</p>
                        </div>
                        <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
                          <div className="w-full max-w-xs">
                            <AppCombobox<AssessmentOption>
                              name={`assessmentType.${field.id}`}
                              label="Assessment type"
                              placeholder="Choose assessment…"
                              dropdownPositionClass="absolute top-full left-0 right-0 mt-1"
                              options={assessmentTypes.filter(option => !(assessmentMarks ?? []).some(mark => mark.subjectId === selectedSubjectIds[index] && mark.assessmentTypeId === option.id))}
                              value={assessmentDrafts[field.id] ?? ''}
                              selected={assessmentTypes.find(option => option.id === assessmentDrafts[field.id]) ?? undefined}
                              onSelect={option => setAssessmentDrafts(prev => ({ ...prev, [field.id]: option?.id ?? '' }))}
                              getLabel={option => option.name}
                              getValue={option => option.id}
                            />
                          </div>
                          <ButtonElement
                            type="button"
                            text="Add"
                            onClick={() => {
                              const assessmentTypeId = assessmentDrafts[field.id]
                              const subjectId = selectedSubjectIds[index]
                              if (!assessmentTypeId || !subjectId) return
                              setAssessmentMarks(prev => [...(prev ?? []), { subjectId, assessmentTypeId, marksObtained: 0 }])
                              setAssessmentDrafts(prev => ({ ...prev, [field.id]: '' }))
                            }}
                          />
                        </div>
                      </div>
                      {(assessmentMarks ?? []).filter(mark => mark.subjectId === selectedSubjectIds[index]).length === 0 ? (
                        <p className="rounded-md border border-dashed border-slate-300 px-3 py-3 text-center text-sm text-slate-500 dark:border-zinc-600 dark:text-slate-400">No assessments added yet.</p>
                      ) : (
                        <div className="space-y-2">
                          {(assessmentMarks ?? []).map((mark, markIndex) => mark.subjectId === selectedSubjectIds[index] ? (
                            <div key={`${mark.subjectId}-${mark.assessmentTypeId}`} className="flex items-center gap-3 rounded-md bg-white px-3 py-2 dark:bg-zinc-900">
                              <span className="min-w-0 flex-1 text-sm font-medium">{assessmentTypes.find(option => option.id === mark.assessmentTypeId)?.name ?? 'Assessment'}</span>
                              <label className="flex items-center gap-2 text-xs text-slate-500">Marks
                                <input
                                  type="number" min="0" step="0.01" value={mark.marksObtained}
                                  onChange={event => setAssessmentMarks(prev => (prev ?? []).map((item, i) => i === markIndex ? { ...item, marksObtained: Number(event.target.value) } : item))}
                                  className="w-24 rounded-md border border-slate-300 bg-white px-2 py-1.5 text-sm text-slate-800 outline-none focus:border-blue-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-white"
                                />
                              </label>
                              <button type="button" aria-label="Remove assessment" onClick={() => setAssessmentMarks(prev => (prev ?? []).filter((_, i) => i !== markIndex))} className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"><X size={16} /></button>
                            </div>
                          ) : null)}
                        </div>
                      )}
                      {assessmentTypes.length === 0 && <p className="mt-2 text-xs text-amber-600">Assessment types are unavailable. Please check the assessment list endpoint.</p>}
                    </div>
                  )}

                  <div className="mt-1">

                    <InputElement
                      label="Practical Marks"
                      form={form}
                      name={`marksObtained.${index}.prMarksObtaineds`}
                      type="number"
                      step="0.01"
                      min={0}
                      max={25}
                      placeholder="0.00"
                    />

                  </div>

                  <div className="mt-1">
                    <InputElement
                      label="Full Marks"
                      form={form}
                      name={`marksObtained.${index}.fullMarks`}
                      inputType="number"
                      placeholder="Full marks"
                      step="0.1"
                      readOnly
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      remove(index)
                      setSelectedSubjectIds((prev) => {
                        const updated = { ...prev }
                        delete updated[index]
                        return updated
                      })
                      setSelectedFullMarks((prev) => {
                        const updated = { ...prev }
                        delete updated[index]
                        return updated
                      })
                    }}
                    className="absolute right-[-4] top-6 text-red-400 hover:text-red-600"
                  >
                    <X />
                  </button>
                </div>
              ))}

              <ButtonElement
                type="button"
                text="Add Subject"
                onClick={() =>
                  append({
                    subjectId: '',
                    prMarksObtaineds: 0,
                    thMarksObtaineds: 0,
                    fullMarks: 0,
                  })
                }
              />
            </div>

            <div className="flex justify-center mt-6">
              <ButtonElement type="submit" text="Submit" />
            </div>
          </form>
        </fieldset>
      </div>
    </div>
  )
}

export default AddExamResultForm
