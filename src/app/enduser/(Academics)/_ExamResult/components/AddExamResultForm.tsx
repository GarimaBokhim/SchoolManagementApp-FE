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
import { useGetExamById } from '../../Exam/hooks'

type AssessmentMarkEntry = {
  assessmentId?: string
  subjectId: string
  assessmentTypeId: string
  marksObtained: number
  fullMarks?: number
  name?: string
}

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
  practicalMarksMax: number,
  isAssessment: boolean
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
      ...(!isAssessment ? [{
        name: 'prMarksObtaineds',
        label: 'Practical Marks',
        value: Number(item.prMarksObtaineds),
        max: practicalMarksMax,
      }] : []),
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
  const [selectedExamIsAssessment, setSelectedExamIsAssessment] = useState(false)
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null)
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<{ [key: number]: string | null }>({})
  const [selectedClassId, setSelectedClassId] = useState<string | undefined>(undefined)
  const selectedClassSymbol = allClass?.Items?.find(
    (classItem) => classItem.id === selectedClassId
  )?.classSymbol
  const practicalMarksMax =
    selectedClassSymbol !== undefined && Number(selectedClassSymbol) <= 11
      ? 50
      : 25
  const [assessmentMarks, setAssessmentMarks] = useState<AssessmentMarkEntry[]>([])
  const [assessmentDrafts, setAssessmentDrafts] = useState<Record<string, string>>({})

  const { data: allExam } = useGetAllExams()
  const { data: allStudents } = useGetStudentByClass(selectedClassId || '')
  const { data: allSubject } = useGetSubjectByClassId(
    selectedExamIsAssessment ? undefined : selectedClassId,
    selectedExamIsAssessment ? undefined : selectedExamId ?? undefined
  )
  const { data: selectedExamDetail } = useGetExamById(selectedExamId ?? '')

  const assessmentExamSubjects = (() => {
    const subjects =
      (selectedExamDetail as any)?.ExamSubjectDTOs ??
      (selectedExamDetail as any)?.examSubjectDTOs ??
      (selectedExamDetail as any)?.examSubjects ??
      []

    return subjects.map((subject: any) => ({
      id: subject.subjectId,
      subjectName: subject.subjectName ?? subject.SubjectName ?? '',
      fullMarks: Number(subject.fullMarksTh ?? subject.FullMarksTh ?? 0),
    }))
  })()

  const subjectOptions = selectedExamIsAssessment
    ? assessmentExamSubjects
    : (allSubject ?? [])

  useEffect(() => {
    if (!selectedExamId || !selectedExamDetail) return

    const rawExam = selectedExamDetail as any
    const isAssessment =
      rawExam.isAssessment ?? rawExam.IsAssessment ?? false
    setSelectedExamIsAssessment(Boolean(isAssessment))

    const rawSubjects =
      rawExam.ExamSubjectDTOs ??
      rawExam.examSubjectDTOs ??
      rawExam.examSubjects ??
      []

    if (isAssessment) {
      remove()
      const newSubjectIds: { [key: number]: string | null } = {}

      rawSubjects.forEach((subject: any, index: number) => {
        newSubjectIds[index] = subject.subjectId
        append({
          subjectId: subject.subjectId,
          prMarksObtaineds: 0,
          thMarksObtaineds: 0,
          fullMarks: Number(subject.fullMarksTh ?? subject.FullMarksTh ?? 0),
        })

        const assessments = subject.Assessments ?? subject.assessments ?? []
        setAssessmentMarks((previous) => [
          ...(previous ?? []).filter((mark) => mark.subjectId !== subject.subjectId),
          ...assessments.map((assessment: any) => ({
            assessmentId:
              assessment.Id ?? assessment.id ?? assessment.assessmentId ?? '',
            subjectId: subject.subjectId,
            assessmentTypeId:
              assessment.AssessmentTypeId ?? assessment.assessmentTypeId ?? '',
            marksObtained: 0,
            fullMarks: Number(
              assessment.FullMarks ?? assessment.fullMarks ?? 0
            ),
            name:
              assessment.AssessmentTypeName ??
              assessment.assessmentTypeName ??
              '',
          })),
        ])
      })

      setSelectedSubjectIds(newSubjectIds)
    }
  }, [append, remove, selectedExamDetail, selectedExamId])

  useEffect(() => {
    if (!marks) return

    const errors = new Map(
      validateMarks(marks, practicalMarksMax, selectedExamIsAssessment).map(({ field, message }) => [
        field,
        message,
      ])
    )

    marks.forEach((_, index) => {
      const fields = selectedExamIsAssessment
        ? (['thMarksObtaineds'] as const)
        : (['thMarksObtaineds', 'prMarksObtaineds'] as const)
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

      if (selectedExamIsAssessment) {
        form.clearErrors(`marksObtained.${index}.prMarksObtaineds` as FieldPath<IExamResult>)
      }
    })
  }, [form, marks, practicalMarksMax, selectedExamIsAssessment])

  // Auto-populate subject rows when subjects load after exam selection
  useEffect(() => {
    if (selectedExamIsAssessment) return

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
  }, [allSubject, append, remove, selectedExamIsAssessment])

  const handleClose = () => {
    form.reset()
    setSelectedClassId(undefined)
    setSelectedExamId(null)
    setSelectedExamIsAssessment(false)
    setSelectedStudentId(null)
    setSelectedSubjectIds({})
    setAssessmentMarks([])
    setAssessmentDrafts({})
    remove()
    onClose()
  }

  const onSubmit: SubmitHandler<IExamResult> = async (data) => {
    const markErrors = validateMarks(data.marksObtained, practicalMarksMax, selectedExamIsAssessment)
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
          ...(!selectedExamIsAssessment ? { prMarksObtaineds: item.prMarksObtaineds } : {}),
          thMarksObtaineds: item.thMarksObtaineds,
          fullMarks: item.fullMarks
        })),
        assessmentMarks: selectedExamIsAssessment
          ? (assessmentMarks ?? [])
              .filter(mark => data.marksObtained.some(item => item.subjectId === mark.subjectId))
              .map(mark => ({
                assessmentId: mark.assessmentId ?? '',
                subjectId: mark.subjectId,
                assessmentTypeId: mark.assessmentTypeId,
                marksObtained: mark.marksObtained,
              }))
          : []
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
              const isAssessment = exam?.isAssessment ?? false

              setSelectedExamId(id)
              setSelectedExamIsAssessment(isAssessment)
              setSelectedClassId(classId)
              form.setValue('examId', id)
              setSelectedStudentId(null)
              form.setValue('studentId', '')
            }}
            getLabel={(exam) => {
              const examName = exam?.name?.trim() ?? ''
              const examClassId =
                (exam as any)?.classId ?? (exam as any)?.ClassId ?? ''
              const className =
                (exam as any)?.className ??
                (exam as any)?.ClassName ??
                allClass?.Items?.find(
                  (classItem) => String(classItem.id) === String(examClassId)
                )?.name ??
                ''

              return className ? `${examName} - ${className}` : examName
            }}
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
            const configuredSubjectRow =
              selectedExamIsAssessment &&
              index < assessmentExamSubjects.length &&
              assessmentExamSubjects[index]?.id === subjectId
            const subjectAssessments = (assessmentMarks ?? [])
              .map((mark, markIndex) => ({ mark, markIndex }))
              .filter(({ mark }) => mark.subjectId === subjectId)

            return (
              <div key={field.id} className="mb-3 overflow-visible">
                <div className="grid grid-cols-1 items-center gap-3 rounded-t-lg border border-slate-200 bg-white p-3 dark:border-zinc-700 dark:bg-zinc-900/30 md:grid-cols-12">
                  <div className={selectedExamIsAssessment ? "md:col-span-5" : "md:col-span-4"}>
                    <AppCombobox
                      label="Subject"
                      name={`marksObtained.${index}.subjectId`}
                      form={form}
                      dropdownPositionClass="absolute"
                      value={subjectId ?? ''}
                      options={subjectOptions.filter((subject: { id: string; subjectName: string; fullMarks: number }) => {
                        const selectedIds = Object.values(selectedSubjectIds)
                        return subject.id === subjectId || !selectedIds.includes(subject.id)
                      })}
                      selected={subjectOptions.find((subject: { id: string; subjectName: string; fullMarks: number }) => subject.id === subjectId) || null}
                      onSelect={(subject: { id: string; subjectName: string; fullMarks: number } | null) => {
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

                  {!selectedExamIsAssessment && <div className="md:col-span-2">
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
                  </div>}

                  <div className={selectedExamIsAssessment ? "md:col-span-3" : "md:col-span-2"}>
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

                {selectedExamIsAssessment && <div className="rounded-b-lg border border-t-0 border-slate-200 bg-gradient-to-br from-slate-50 via-white to-blue-50/40 p-4 dark:border-zinc-700 dark:from-zinc-800/60 dark:via-zinc-900 dark:to-blue-950/20">
                  <div className="mb-4 border-b border-slate-200 pb-3 text-center dark:border-zinc-700">
                    <h3 className="text-base font-semibold text-slate-800 dark:text-slate-100">Assessment marks</h3>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {configuredSubjectRow
                        ? 'Exam assessments and their full marks'
                        : 'Choose an assessment component and enter marks'}
                    </p>
                  </div>

                  {!configuredSubjectRow && (
                    <div className="mb-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
                      <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-[minmax(0,1fr)_88px]">
                        <AppCombobox<AssessmentOption>
                          name={`assessmentType.${field.id}`}
                          label="Assessment type"
                          placeholder="Search assessment..."
                          dropdownPositionClass="absolute top-full left-0 right-0 mt-1 z-50"
                          options={assessmentTypes.filter((option) =>
                            !subjectAssessments.some(
                              ({ mark }) => mark.assessmentTypeId === option.id
                            )
                          )}
                          value={assessmentDrafts[field.id] ?? ''}
                          selected={
                            assessmentTypes.find(
                              (option) => option.id === assessmentDrafts[field.id]
                            ) ?? undefined
                          }
                          onSelect={(option) =>
                            setAssessmentDrafts((previous) => ({
                              ...previous,
                              [field.id]: option?.id ?? '',
                            }))
                          }
                          getLabel={(option) => option.name}
                          getValue={(option) => option.id}
                        />
                        <ButtonElement
                          type="button"
                          text="Add"
                          disabled={
                            !subjectId ||
                            !assessmentDrafts[field.id] ||
                            assessmentTypes.length === 0
                          }
                          onClick={() => {
                            const assessmentTypeId = assessmentDrafts[field.id]
                            if (!assessmentTypeId || !subjectId) {
                              toast.error(
                                !subjectId
                                  ? 'Select a subject before adding an assessment.'
                                  : 'Select an assessment type before adding.'
                              )
                              return
                            }

                            setAssessmentMarks((previous) => [
                              ...(previous ?? []),
                              {
                                assessmentId: '',
                                subjectId,
                                assessmentTypeId,
                                marksObtained: 0,
                              },
                            ])
                            setAssessmentDrafts((previous) => ({
                              ...previous,
                              [field.id]: '',
                            }))
                          }}
                          className="h-[42px]"
                        />
                      </div>
                      {!subjectId && (
                        <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-xs font-medium text-amber-700 dark:bg-amber-950/30 dark:text-amber-300">
                          Select a subject above before adding an assessment.
                        </p>
                      )}
                    </div>
                  )}

                  {subjectAssessments.length ? (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {subjectAssessments.map(({ mark, markIndex }) => (
                        <div
                          key={`${mark.subjectId}-${mark.assessmentTypeId}`}
                          className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-zinc-700 dark:bg-zinc-900"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                            {mark.name ||
                              assessmentTypes.find((option) => option.id === mark.assessmentTypeId)?.name ||
                              'Assessment'}
                              </p>
                              {mark.fullMarks !== undefined && (
                                <span className="mt-1 inline-flex rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
                                  Full marks: {mark.fullMarks}
                                </span>
                              )}
                            </div>
                            {!configuredSubjectRow && (
                              <button
                                type="button"
                                aria-label="Remove assessment"
                                onClick={() =>
                                  setAssessmentMarks((previous) =>
                                    (previous ?? []).filter((_, itemIndex) => itemIndex !== markIndex)
                                  )
                                }
                                className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                              >
                                <X size={16} />
                              </button>
                            )}
                          </div>
                          <label className="mt-3 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                            Assessment marks
                            <input
                              type="number"
                              step="0.01"
                              min={0}
                              max={mark.fullMarks}
                              value={mark.marksObtained}
                              onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                                const marksObtained = Number(event.target.value)
                                setAssessmentMarks((previous) => (previous ?? []).map((item, itemIndex) =>
                                  itemIndex === markIndex ? { ...item, marksObtained } : item
                                ))
                              }}
                              className="mt-1.5 w-full rounded-lg border-2 border-slate-300 bg-white px-3 py-2.5 text-base font-medium text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 dark:border-zinc-600 dark:bg-zinc-800 dark:text-white"
                            />
                          </label>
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
                </div>}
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
