/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
'use client'

import { SubmitHandler, UseFormReturn, useFieldArray } from 'react-hook-form'
import { InputElement } from '@/components/Input/InputElement'
import { ButtonElement } from '@/components/Buttons/ButtonElement'
import { Fragment, useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { IExamResult, IExamUpdateResult } from '../types/IExamResults'
import { AssessmentOption, useEditExamResult, useGetAssessmentTypes, useGetExamResultById } from '../hooks'
import toast from 'react-hot-toast'
import useErrorHandler from '@/components/helpers/ErrorHandling'
import { AppCombobox } from '@/components/Input/ComboBox'
import { useGetAllExams } from '../../Exam/hooks'
import { useGetStudentByClass, useGetStudentById } from '@/app/enduser/(StudentManagement)/Student/hooks'
import { useGetSubjectByClassId } from '../../Subject/hooks'
import { useGetAllClass } from '../../Class/hooks'
import { IStudent } from '@/app/enduser/(StudentManagement)/Student/types/IStudents'
import { IExam } from '../../Exam/types/IExams'
import { ISubjectByClass } from '../../Subject/types/ISubjects'

type Props = {
  form: UseFormReturn<IExamResult>
  onClose: () => void
  ExamResultId: string
}

const EditExamResultForm = ({ form, onClose, ExamResultId }: Props) => {
  const editExamResult = useEditExamResult()
  const { handleError, clearError } = useErrorHandler()

  const { control, reset, watch, setValue } = form

  const [selectedExam, setSelectedExam] = useState<IExam | undefined>()
  const [selectedStudent, setSelectedStudent] = useState<IStudent | undefined>()
  const [selectedExamId, setSelectedExamId] = useState<string | null>(null)
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null)
  const [selectedClassId, setSelectedClassId] = useState<string | undefined>('')
  const [assessmentDrafts, setAssessmentDrafts] = useState<Record<string, string>>({})

  const { data: ExamResultData, isLoading: isLoadingExamResult } =
    useGetExamResultById(ExamResultId)

  const { data: allExam, isLoading: isLoadingExams } = useGetAllExams()

  const { data: allSubject } = useGetSubjectByClassId(
    selectedClassId,
    selectedExamId ?? undefined
  )

  const { data: allStudents } = useGetStudentByClass(selectedClassId || '')

  const { data: allClass } = useGetAllClass()
  const { data: assessmentTypes = [] } = useGetAssessmentTypes()

  const { data: studentData, isLoading: isLoadingStudent } =
    useGetStudentById(ExamResultData?.studentId || '')

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'marksObtained',
  })
  const {
    fields: assessmentFields,
    append: appendAssessment,
    remove: removeAssessment,
  } = useFieldArray({ control, name: 'assessmentMarks' })

  // INIT — populate form from existing ExamResult
  useEffect(() => {
    if (!ExamResultData || !allExam?.Items) return

    const exam = allExam.Items.find((e: IExam) => e.id === ExamResultData.examId)
    setSelectedExam(exam)
    setSelectedExamId(exam?.id ?? null)
    setSelectedClassId(exam?.classId)
    setSelectedStudentId(ExamResultData.studentId)

    const normalizedMarks = (ExamResultData.marksObtained ?? []).map((item: any) => ({
      subjectId: item.subjectId,
      prMarksObtaineds: item.practicalMarks,
      thMarksObtaineds: item.theoreticalMarks,
      fullMarks: item.fullMarks,
    }));


    reset({
      examId: ExamResultData.examId,
      studentId: ExamResultData.studentId,
      remarks: ExamResultData.remarks,
      marksObtained: normalizedMarks,
      assessmentMarks: ExamResultData.assessmentMarks ?? [],
    });
  }, [ExamResultData, allExam, reset])



  // Set selectedStudent from studentData for initial display fallback
  useEffect(() => {
    if (studentData) setSelectedStudent(studentData)
  }, [studentData])

  const handleClose = () => {
    reset()
    onClose()
  }

  const onSubmit: SubmitHandler<IExamResult> = async (data) => {
    clearError()
    const toastId = toast.loading('Updating Exam Result...', {
      position: 'top-right',
    })

    try {
      const transformedData = {
        examId: data.examId,
        studentId: data.studentId,
        remarks: data.remarks,

        marksObtained: data.marksObtained.map((item) => ({
          subjectId: item.subjectId,
          ...(!selectedExam?.isAssessment ? { prMarksObtaineds: item.prMarksObtaineds } : {}),
          thMarksObtaineds: item.thMarksObtaineds,
          fullMarks: item.fullMarks,
        })),
        assessmentMarks: selectedExam?.isAssessment
          ? (data.assessmentMarks ?? []).map((item) => ({
              assessmentId: item.assessmentId ?? '',
              subjectId: item.subjectId,
              assessmentTypeId: item.assessmentTypeId,
              marksObtained: Number(item.marksObtained) || 0,
            }))
          : [],
      }

      await editExamResult.mutateAsync({ id: ExamResultId, data: transformedData as any })
      toast.success('Data updated successfully', {
        id: toastId,
        position: 'top-right',
        duration: 4000,
      })

      handleClose()
    } catch (error) {
      toast.error(handleError(error), {
        id: toastId,
        position: 'top-right',
        duration: 5000,
      })
    }
  }

  if (isLoadingExamResult || isLoadingExams || isLoadingStudent) {
    return (
      <div className="fixed inset-0 z-[100] ml-12 flex items-center justify-center bg-black/40 p-3 backdrop-blur-sm sm:ml-16 sm:p-5 md:ml-64">
      <div className="flex min-h-48 w-full max-w-[min(96vw,1400px)] items-center justify-center rounded-xl bg-white p-8 text-sm text-slate-500 shadow-2xl dark:bg-[#27272a] dark:text-slate-300">
          Loading exam result…
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-[100] ml-12 flex items-start justify-center overflow-y-auto bg-black/40 p-3 backdrop-blur-sm sm:ml-16 sm:p-5 md:ml-64 md:items-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-exam-result-dialog-title"
        className="my-auto max-h-[94vh] w-full max-w-[min(96vw,1400px)] overflow-y-auto rounded-xl bg-[#FBFBFB] p-5 shadow-2xl dark:bg-[#27272a] sm:p-7"
      >

        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <h1 id="edit-exam-result-dialog-title" className="text-xl font-semibold">Edit Exam Result</h1>
          <button type="button" onClick={handleClose} aria-label="Close edit exam result">
            <X />
          </button>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)}>

          {/* TOP FIELDS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">

            {/* EXAM */}
            <AppCombobox<IExam>
              label="Exam"
              name="examId"
              form={form}
              selected={selectedExam ?? undefined}
              options={allExam?.Items ?? []}
              onSelect={(exam) => {
                setSelectedExam(exam || undefined)
                setSelectedExamId(exam?.id ?? null)
                setSelectedClassId(exam?.classId)
                setValue('examId', exam?.id ?? '')

                // Reset student when exam changes
                setSelectedStudentId(null)
                setSelectedStudent(undefined)
                setValue('studentId', '')
              }}
              getLabel={(e) => e.name}
              getValue={(e) => e.id ?? ''}
            />

            {/* STUDENT */}
            <AppCombobox<IStudent>
              label="Student Name"
              name="studentId"
              form={form}
              selected={
                allStudents?.Items.find((s) => s.id === selectedStudentId) ||
                selectedStudent ||
                undefined
              }
              options={allStudents?.Items ?? []}
              onSelect={(student) => {
                const id = student?.id ?? ''
                setSelectedStudentId(id)
                setSelectedStudent(student || undefined)
                setValue('studentId', id)
              }}
              getLabel={(s) =>
                [s.firstName, s.middleName, s.lastName].filter(Boolean).join(' ')
              }
              getValue={(s) => s.id ?? ''}
              renderOptionExtra={(s) => (
                <div>
                  {allClass?.Items.find((i) => i.id === s?.classId)?.name}
                </div>
              )}
            />

            {/* REMARKS */}
            <InputElement
              label="Remark"
              form={form}
              name="remarks"
              inputType="text"
              placeholder="Enter remark"
            />
          </div>

          {/* SUBJECT MARKS */}
          <div className="mt-10">
            <h2 className="text-lg font-semibold mb-3">Subject Marks</h2>

            {fields.map((field, index) => {
              const currentSubjectId = watch(
                `marksObtained.${index}.subjectId`
              )

              const subjectAssessmentFields = assessmentFields
                .map((assessmentField, assessmentIndex) => ({ assessmentField, assessmentIndex }))
                .filter(({ assessmentIndex }) => watch(`assessmentMarks.${assessmentIndex}.subjectId`) === currentSubjectId)

              return (
                <Fragment key={field.id}>
                <div className="grid grid-cols-1 items-center gap-4 rounded-t-lg border border-slate-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900/30 md:grid-cols-12">

                  {/* SUBJECT */}
                  <div className="col-span-12 md:col-span-4">
                    <AppCombobox<ISubjectByClass>
                      label="Subject"
                      name={`marksObtained.${index}.subjectId`}
                      form={form}
                      options={(allSubject ?? []).filter(option => option.id === currentSubjectId || !fields.some((_, rowIndex) => rowIndex !== index && watch(`marksObtained.${rowIndex}.subjectId`) === option.id))}
                      value={currentSubjectId}
                      selected={allSubject?.find(option => option.id === currentSubjectId)}
                      onSelect={option => {
                        const nextSubjectId = option?.id ?? ''
                        setValue(`marksObtained.${index}.subjectId`, nextSubjectId, { shouldDirty: true, shouldValidate: true })
                        assessmentFields.forEach((_, assessmentIndex) => {
                          if (watch(`assessmentMarks.${assessmentIndex}.subjectId`) === currentSubjectId) {
                            setValue(`assessmentMarks.${assessmentIndex}.subjectId`, nextSubjectId, { shouldDirty: true })
                          }
                        })
                      }}
                      getLabel={option => option.subjectName}
                      getValue={option => option.id}
                    />
                  </div>


                  {!selectedExam?.isAssessment && <div className="mt-1 md:col-span-2">

                    <InputElement
                      label="Practical Marks"
                      form={form}
                      name={`marksObtained.${index}.prMarksObtaineds`}
                      type="number"
                      step="0.01"
                      min={0}
                      placeholder="0.00"
                    />

                  </div>}


                  {/* PRACTICAL MARKS */}


                  {/* THEORY MARKS */}
                  <div className="mt-1 md:col-span-2">

                    <InputElement
                      label="Theoretical Marks"
                      form={form}
                      name={`marksObtained.${index}.thMarksObtaineds`}
                      type="number"
                      step="0.01"
                      min={0}
                      placeholder="0.00"
                      required
                    />
                  </div>


                  {/* FULL MARKS */}
                  <div className="col-span-12 md:col-span-2">

                    <InputElement
                      label="Full Marks"
                      form={form}
                      name={`marksObtained.${index}.fullMarks`}
                      inputType="number"
                      type="number"
                      step="0.01"
                      min={0}
                    />

                  </div>


                </div>

                {selectedExam?.isAssessment && <div className="mb-4 rounded-b-lg border border-t-0 border-slate-200 bg-slate-50/70 p-4 dark:border-zinc-700 dark:bg-zinc-800/40">
                  <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Assessment marks</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Existing assessment marks are loaded below and can be edited or removed.</p>
                    </div>
                    <div className="flex items-center gap-2 sm:w-[min(28rem,60%)]">
                      <div className="min-w-0 flex-1">
                        <AppCombobox<AssessmentOption>
                          name={`assessmentType.${field.id}`}
                          label="Assessment type"
                          placeholder="Choose assessment…"
                          dropdownPositionClass="absolute top-full left-0 right-0 mt-1"
                          options={assessmentTypes.filter(option => !subjectAssessmentFields.some(({ assessmentIndex }) => watch(`assessmentMarks.${assessmentIndex}.assessmentTypeId`) === option.id))}
                          value={assessmentDrafts[currentSubjectId] ?? ''}
                          selected={assessmentTypes.find(option => option.id === assessmentDrafts[currentSubjectId]) ?? undefined}
                          onSelect={option => setAssessmentDrafts(prev => ({ ...prev, [currentSubjectId]: option?.id ?? '' }))}
                          getLabel={option => option.name}
                          getValue={option => option.id}
                        />
                      </div>
                      <ButtonElement
                        type="button"
                        text="Add"
                        onClick={() => {
                          const assessmentTypeId = assessmentDrafts[currentSubjectId]
                          if (!assessmentTypeId || !currentSubjectId) return
                          appendAssessment({ subjectId: currentSubjectId, assessmentTypeId, marksObtained: 0 })
                          setAssessmentDrafts(prev => ({ ...prev, [currentSubjectId]: '' }))
                        }}
                      />
                    </div>
                  </div>

                  {subjectAssessmentFields.length ? (
                    <div className="space-y-2">
                      {subjectAssessmentFields.map(({ assessmentField, assessmentIndex }) => {
                        const assessmentTypeId = watch(`assessmentMarks.${assessmentIndex}.assessmentTypeId`)
                        return (
                          <div key={assessmentField.id} className="grid grid-cols-1 items-center gap-3 rounded-md bg-white px-3 py-2 dark:bg-zinc-900 sm:grid-cols-[minmax(0,1fr)_12rem_auto]">
                            <AppCombobox<AssessmentOption>
                              name={`assessmentMarks.${assessmentIndex}.assessmentTypeId`}
                              label="Assessment type"
                              form={form}
                              options={assessmentTypes.filter(option => option.id === assessmentTypeId || !assessmentFields.some((_, otherIndex) => otherIndex !== assessmentIndex && watch(`assessmentMarks.${otherIndex}.subjectId`) === currentSubjectId && watch(`assessmentMarks.${otherIndex}.assessmentTypeId`) === option.id))}
                              value={assessmentTypeId}
                              selected={assessmentTypes.find(option => option.id === assessmentTypeId) ?? undefined}
                              onSelect={option => setValue(`assessmentMarks.${assessmentIndex}.assessmentTypeId`, option?.id ?? '')}
                              getLabel={option => option.name}
                              getValue={option => option.id}
                            />
                            <InputElement
                              label="Assessment marks"
                              form={form}
                              name={`assessmentMarks.${assessmentIndex}.marksObtained`}
                              type="number"
                              step="0.01"
                              min={0}
                              placeholder="0"
                            />
                            <button type="button" aria-label="Remove assessment mark" onClick={() => removeAssessment(assessmentIndex)} className="justify-self-end rounded-md p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40"><X size={16} /></button>
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <p className="rounded-md border border-dashed border-slate-300 px-3 py-3 text-center text-sm text-slate-500 dark:border-zinc-600 dark:text-slate-400">No assessments added for this subject.</p>
                  )}
                  {!assessmentTypes.length && <p className="mt-2 text-xs text-amber-600">Assessment types could not be loaded.</p>}
                </div>}
                </Fragment>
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
                    isNew: true,
                  } as any)
                }
              />
            </div>
          </div>

          {/* ACTIONS */}
          <div className="flex justify-center mt-6 gap-4">
            <ButtonElement text="Cancel" type="button" onClick={handleClose} />
            <ButtonElement text="Update" type="submit" />
          </div>

        </form>
      </div>
    </div>
  )
}

// const SubjectNameDisplay = ({ subjectId }: { subjectId: string }) => {
//   const { data } = useGetSubjectById(subjectId)
//   return <span>{data?.name}</span>
// }

export default EditExamResultForm
