/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/set-state-in-effect */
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
import { useEffect, useState } from 'react'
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
  marks: IExamResult['marksObtained'] | undefined,
  practicalMarksMax: number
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
        max: practicalMarksMax,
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
  const [selectedClassId, setSelectedClassId] = useState<string | undefined>(undefined)
  const selectedClassName = allClass?.Items?.find(
    (classItem) => classItem.id === selectedClassId
  )?.name
  const classLevel = selectedClassName?.match(/\d+/)?.[0]
  const practicalMarksMax =
    classLevel !== undefined && Number(classLevel) <= 8 ? 50 : 25
  const [assessmentMarks, setAssessmentMarks] = useState<IExamResult['assessmentMarks']>([])
  const [assessmentDrafts, setAssessmentDrafts] = useState<Record<string, string>>({})

  const { data: allExam } = useGetAllExams()
  const { data: allStudents } = useGetStudentByClass(selectedClassId || '')
  const { data: allSubject } = useGetSubjectByClassId(selectedClassId, selectedExamId ?? undefined)

  useEffect(() => {
    if (!marks) return

    const errors = new Map(
      validateMarks(marks, practicalMarksMax).map(({ field, message }) => [
        field,
        message,
      ])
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
  }, [form, marks, practicalMarksMax])

  // Auto-populate subject rows when subjects load after exam selection
  useEffect(() => {
    if (!allSubject || allSubject.length === 0) {
      remove()
      setSelectedSubjectIds({})
      return
    }

    remove()

    const newSubjectIds: { [key: number]: string | null } = {}
    allSubject.forEach((subject, index) => {
      newSubjectIds[index] = subject.id
    })

    setSelectedSubjectIds(newSubjectIds)

    allSubject.forEach((subject) => {
      append({
        subjectId: subject.id,
        prMarksObtaineds: 0,
        thMarksObtaineds: 0,
        fullMarks: subject.fullMarks,
      })
    })
  }, [allSubject, append, remove])

  const handleClose = () => {
    form.reset()
    setSelectedClassId(undefined)
    setSelectedExamId(null)
    setSelectedStudentId(null)
    setSelectedSubjectIds({})
    setAssessmentMarks([])
    setAssessmentDrafts({})
    remove()
    onClose()
  }

  const onSubmit: SubmitHandler<IExamResult> = async (data) => {
    const markErrors = validateMarks(data.marksObtained, practicalMarksMax)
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
    <fieldset className="text-slate-900 dark:text-white">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-semibold">Add Exam Result</h1>
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close add exam result"
          className="rounded-md p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-zinc-700 dark:hover:text-white"
        >
          <X />
        </button>
      </div>

      <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
        <div className="mt-2 grid grid-cols-1 gap-4 md:grid-cols-3">
          <AppCombobox
            label="Exam"
            name="examId"
            form={form}
            dropdownPositionClass="absolute"
            value={selectedExamId}
            options={allExam?.Items ?? []}
            selected={allExam?.Items?.find((exam) => exam.id === selectedExamId) || null}
            onSelect={(exam) => {
              const id = exam?.id ?? ''
              const classId = exam?.classId ?? undefined

              setSelectedExamId(id)
              setSelectedClassId(classId)
              form.setValue('examId', id)
              setSelectedStudentId(null)
              form.setValue('studentId', '')
            }}
            getLabel={(exam) => exam?.name ?? ''}
            getValue={(exam) => exam?.id ?? ''}
          />

          <AppCombobox
            label="Student Name"
            name="studentId"
            form={form}
            dropdownPositionClass="absolute"
            value={selectedStudentId}
            options={allStudents?.Items ?? []}
            selected={allStudents?.Items.find((student) => student.id === selectedStudentId) || null}
            onSelect={(student) => {
              const id = student?.id ?? ''
              setSelectedStudentId(id)
              form.setValue('studentId', id)
            }}
            getLabel={(student) => `${student?.firstName ?? ''} ${student?.lastName ?? ''}`.trim()}
            getValue={(student) => student?.id ?? ''}
            renderOptionExtra={(student) => (
              <div>{allClass?.Items.find((item) => item.id === student?.classId)?.name}</div>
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

        <div className="mt-8">
          <h2 className="mb-3 text-center text-lg font-semibold">Subject Marks</h2>

          {fields.map((field, index) => {
            const subjectId = selectedSubjectIds[index]
            const subjectAssessments = (assessmentMarks ?? [])
              .map((mark, markIndex) => ({ mark, markIndex }))
              .filter(({ mark }) => mark.subjectId === subjectId)

            return (
              <div key={field.id} className="mb-3 overflow-visible">
                <div className="grid grid-cols-1 items-center gap-3 rounded-t-lg border border-slate-200 bg-white p-3 dark:border-zinc-700 dark:bg-zinc-900/30 md:grid-cols-12">
                  <div className="md:col-span-4">
                    <AppCombobox
                      label="Subject"
                      name={`marksObtained.${index}.subjectId`}
                      form={form}
                      dropdownPositionClass="absolute"
                      value={subjectId ?? ''}
                      options={(allSubject ?? []).filter((subject) => {
                        const selectedIds = Object.values(selectedSubjectIds)
                        return subject.id === subjectId || !selectedIds.includes(subject.id)
                      })}
                      selected={allSubject?.find((subject) => subject.id === subjectId) || null}
                      onSelect={(subject) => {
                        const id = subject?.id ?? ''
                        const fullMarksValue = subject?.fullMarks ?? 0
                        form.setValue(`marksObtained.${index}.subjectId`, id, { shouldValidate: true })
                        form.setValue(`marksObtained.${index}.fullMarks`, fullMarksValue, { shouldValidate: true })
                        form.setValue(`marksObtained.${index}.prMarksObtaineds`, 0, { shouldValidate: true })
                        form.setValue(`marksObtained.${index}.thMarksObtaineds`, 0, { shouldValidate: true })
                        setSelectedSubjectIds((previous) => ({ ...previous, [index]: id }))
                      }}
                      getLabel={(subject) => subject?.subjectName ?? ''}
                      getValue={(subject) => subject?.id ?? ''}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <InputElement
                      label="Practical Marks"
                      form={form}
                      name={`marksObtained.${index}.prMarksObtaineds`}
                      type="number"
                      step="0.01"
                      min={0}
                      max={practicalMarksMax}
                      placeholder="0.00"
                    />
                  </div>

                  <div className="md:col-span-2">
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

                  <div className="md:col-span-2">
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
                    aria-label="Remove subject"
                    onClick={() => {
                      remove(index)
                      setSelectedSubjectIds((previous) => {
                        const updated: typeof previous = {}
                        Object.entries(previous).forEach(([key, value]) => {
                          const oldIndex = Number(key)
                          if (oldIndex < index) updated[oldIndex] = value
                          if (oldIndex > index) updated[oldIndex - 1] = value
                        })
                        return updated
                      })
                    }}
                    className="flex justify-end p-2 text-slate-400 hover:text-red-600 md:col-span-2"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="rounded-b-lg border border-t-0 border-slate-200 bg-slate-50/70 p-3 dark:border-zinc-700 dark:bg-zinc-800/40">
                  <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="text-center text-sm font-semibold text-slate-800 dark:text-slate-100">Assessment marks</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Add assessment components for this subject.</p>
                    </div>
                    <div className="flex items-center gap-2 sm:w-[min(28rem,60%)]">
                      <div className="min-w-0 flex-1">
                        <AppCombobox<AssessmentOption>
                          name={`assessmentType.${field.id}`}
                          label="Assessment type"
                          placeholder="Assessment type"
                          dropdownPositionClass="absolute top-full left-0 right-0 mt-1"
                          options={assessmentTypes.filter((option) => !subjectAssessments.some(({ mark }) => mark.assessmentTypeId === option.id))}
                          value={assessmentDrafts[field.id] ?? ''}
                          selected={assessmentTypes.find((option) => option.id === assessmentDrafts[field.id]) ?? undefined}
                          onSelect={(option) => setAssessmentDrafts((previous) => ({ ...previous, [field.id]: option?.id ?? '' }))}
                          getLabel={(option) => option.name}
                          getValue={(option) => option.id}
                        />
                      </div>
                      <ButtonElement
                        type="button"
                        text="Add"
                        onClick={() => {
                          const assessmentTypeId = assessmentDrafts[field.id]
                          if (!assessmentTypeId || !subjectId) return
                          setAssessmentMarks((previous) => [
                            ...(previous ?? []),
                            { subjectId, assessmentTypeId, marksObtained: 0 },
                          ])
                          setAssessmentDrafts((previous) => ({ ...previous, [field.id]: '' }))
                        }}
                      />
                    </div>
                  </div>

                  {subjectAssessments.length ? (
                    <div className="space-y-2">
                      {subjectAssessments.map(({ mark, markIndex }) => (
                        <div key={`${mark.subjectId}-${mark.assessmentTypeId}`} className="grid grid-cols-1 items-center gap-3 rounded-md bg-white px-3 py-2 dark:bg-zinc-900 sm:grid-cols-[minmax(0,1fr)_12rem_auto]">
                          <span className="text-sm font-medium">
                            {assessmentTypes.find((option) => option.id === mark.assessmentTypeId)?.name ?? 'Assessment'}
                          </span>
                          <InputElement
                            label="Assessment marks"
                            value={mark.marksObtained}
                            onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                              const marksObtained = Number(event.target.value)
                              setAssessmentMarks((previous) => (previous ?? []).map((item, itemIndex) =>
                                itemIndex === markIndex ? { ...item, marksObtained } : item
                              ))
                            }}
                            type="number"
                            step="0.01"
                            min={0}
                          />
                          <button
                            type="button"
                            aria-label="Remove assessment"
                            onClick={() => setAssessmentMarks((previous) => (previous ?? []).filter((_, itemIndex) => itemIndex !== markIndex))}
                            className="justify-self-end rounded-md p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="rounded-md border border-dashed border-slate-300 px-3 py-3 text-center text-sm text-slate-500 dark:border-zinc-600 dark:text-slate-400">
                      No assessments added yet.
                    </p>
                  )}
                  {!assessmentTypes.length && (
                    <p className="mt-2 text-xs text-amber-600">Assessment types are unavailable. Please check the assessment list endpoint.</p>
                  )}
                </div>
              </div>
            )
          })}

          <div className="flex justify-end">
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
        </div>

        <div className="mt-6 flex justify-center gap-4">
          <ButtonElement text="Cancel" type="button" onClick={handleClose} />
          <ButtonElement type="submit" text="Submit" />
        </div>
      </form>
    </fieldset>
  )
}

export default AddExamResultForm
