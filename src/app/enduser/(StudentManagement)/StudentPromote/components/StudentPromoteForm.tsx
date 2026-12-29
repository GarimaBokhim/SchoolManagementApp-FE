'use client'

import { useMemo, useState } from 'react'
import toast from 'react-hot-toast'
import {
  AlertCircle,
  ArrowRight,
  GraduationCap,
  LoaderCircle,
  Plus,
  Trash2,
  UsersRound,
} from 'lucide-react'
import { AppCombobox } from '@/components/Input/ComboBox'
import { IAcademicYear } from '@/app/enduser/(StudentManagement)/_Registration/types/IRegistration'
import { IClass } from '@/app/enduser/(Academics)/Class/types/IClass'
import { useFilterClassByDate } from '@/app/enduser/(Academics)/Class/hooks'
import { useGetAllAcademicYear } from '@/app/enduser/(StudentManagement)/_Registration/hooks'
import { useGetStudentByClass } from '@/app/enduser/(StudentManagement)/Student/hooks'
import { IStudent } from '@/app/enduser/(StudentManagement)/Student/types/IStudents'
import { PromotionItem } from '../types/IStudentPromote'
import { useCloseAcademicYear, useGetClosedAcademicYear } from '../hooks'

const getName = (
  value: Record<string, unknown>,
  keys: string[],
  fallback = ''
) => {
  for (const key of keys) {
    if (value[key] != null && String(value[key]).trim()) {
      return String(value[key])
    }
  }
  return fallback
}

type SectionOption = {
  id: string
  name: string
}

const EMPTY_CLASSES: IClass[] = []
const EMPTY_ACADEMIC_YEARS: IAcademicYear[] = []
const EMPTY_STUDENTS: IStudent[] = []

const getStudentSectionOptions = (students: IStudent[]): SectionOption[] => {
  const sections = new Map<string, string>()
  students.forEach((student) => {
    const sectionId =
      student.classSectionId?.trim() || student.classSectionName?.trim() || ''
    if (sectionId) {
      sections.set(sectionId, student.classSectionName?.trim() || sectionId)
    }
  })
  return Array.from(sections, ([id, name]) => ({ id, name }))
}

const getStudentSectionId = (student: IStudent) =>
  student.classSectionId?.trim() || student.classSectionName?.trim() || ''

export default function StudentPromoteForm() {
  const [currentClassId, setCurrentClassId] = useState('')
  const [currentSectionId, setCurrentSectionId] = useState('')
  const [targetClassId, setTargetClassId] = useState('')
  const [targetSectionId, setTargetSectionId] = useState('')
  const [selectedStudents, setSelectedStudents] = useState<string[]>([])
  const [promotionList, setPromotionList] = useState<PromotionItem[]>([])
  const [selectedNextAcademicId, setSelectedNextAcademicId] = useState('')

  const closedYearQuery = useGetClosedAcademicYear()

  const { data: classesResponse } = useFilterClassByDate(
    '?IsPagination=false'
  )
  const { data: academicYearsResponse } = useGetAllAcademicYear(
    '?IsPagination=false'
  )

  const closedYear = closedYearQuery.data
  const nextAcademicId = closedYear?.nextAcademicId ?? ''
  const effectiveNextAcademicId =
    selectedNextAcademicId || nextAcademicId

  const classes = Array.isArray(classesResponse?.Items)
    ? classesResponse.Items
    : EMPTY_CLASSES
  const academicYears = Array.isArray(academicYearsResponse?.Items)
    ? academicYearsResponse.Items
    : EMPTY_ACADEMIC_YEARS
  const academicYearOptions = useMemo(
    () =>
      academicYears.map((year) => {
        const raw = year as unknown as Record<string, unknown>
        return {
          Id: getName(raw, ['Id', 'id']),
          Name: getName(raw, ['Name', 'name']),
        }
      }),
    [academicYears]
  )
  const classOptions = useMemo(
    () =>
      classes.map((schoolClass) => {
        const raw = schoolClass as unknown as Record<string, unknown>
        return {
          id: getName(raw, ['id', 'Id']),
          name: getName(raw, ['name', 'Name']),
          classSymbol: Number(raw.classSymbol ?? raw.ClassSymbol ?? 0),
          subjects: [],
        } satisfies IClass
      }),
    [classes]
  )
  const classNameById = useMemo(() => {
    const map = new Map<string, string>()
    classes.forEach((schoolClass) => {
      const raw = schoolClass as unknown as Record<string, unknown>
      const id = getName(raw, ['id', 'Id'])
      const name = getName(raw, ['name', 'Name'], id)
      if (id) map.set(id, name)
    })
    return map
  }, [classes])

  const {
    data: currentClassStudentsResponse,
    isLoading: isCurrentClassStudentsLoading,
    error: currentClassStudentsError,
  } = useGetStudentByClass(currentClassId, true)
  const currentStudents = Array.isArray(currentClassStudentsResponse?.Items)
    ? currentClassStudentsResponse.Items
    : EMPTY_STUDENTS
  const currentSections = useMemo(
    () => getStudentSectionOptions(currentStudents),
    [currentStudents]
  )

  const effectiveCurrentSectionId =
    currentSectionId &&
    currentSections.some((section) => section.id === currentSectionId)
      ? currentSectionId
      : ''

  const visibleStudents = useMemo(
    () =>
      currentStudents.filter(
        (student) =>
          student.id &&
          (!effectiveCurrentSectionId ||
            getStudentSectionId(student) === effectiveCurrentSectionId)
      ),
    [currentStudents, effectiveCurrentSectionId]
  )

  const {
    data: targetClassStudentsResponse,
    isLoading: isTargetClassStudentsLoading,
    error: targetClassStudentsError,
  } = useGetStudentByClass(
    targetClassId,
    true
  )
  const targetStudents = Array.isArray(targetClassStudentsResponse?.Items)
    ? targetClassStudentsResponse.Items
    : EMPTY_STUDENTS
  const targetSections = useMemo(
    () => getStudentSectionOptions(targetStudents),
    [targetStudents]
  )

  const currentClassName =
    classNameById.get(currentClassId) || currentClassId

  const toggleStudent = (studentId: string) => {
    setSelectedStudents((current) =>
      current.includes(studentId)
        ? current.filter((id) => id !== studentId)
        : [...current, studentId]
    )
  }

  const addToPromotionList = () => {
    if (!targetClassId) {
      toast.error('Select a class to move students to')
      return
    }
    if (targetClassStudentsError) {
      toast.error('Unable to load the destination class sections')
      return
    }
    if (targetSections.length > 0 && !targetSectionId) {
      toast.error('Select a section to move students to')
      return
    }

    const targetClassName =
      classNameById.get(targetClassId) || targetClassId
    setPromotionList((current) => {
      const existingIds = new Set(current.map((item) => item.studentId))
      const targetSectionName =
        targetSections.find((section) => section.id === targetSectionId)?.name ??
        ''
      const additions = visibleStudents.flatMap((student) => {
        const studentId = student.id
        if (
          !studentId ||
          !selectedStudents.includes(studentId) ||
          existingIds.has(studentId)
        ) {
          return []
        }
        return [
          {
            studentId,
            classId: targetClassId,
            classSectionId: targetSections.length > 0 ? targetSectionId : null,
            studentName: [
              student.firstName,
              student.middleName,
              student.lastName,
            ]
              .filter(Boolean)
              .join(' ')
              .trim() || studentId,
            className: targetClassName,
            sectionName: targetSectionName,
          },
        ]
      })
      return [...current, ...additions]
    })
  }

  const promoteMutation = useCloseAcademicYear({
    onSuccess: () => {
      toast.success('Academic year closed and students promoted')
      setPromotionList([])
      closedYearQuery.refetch()
    },
    onError: (error) => {
      toast.error(
        error instanceof Error ? error.message : 'Unable to promote students'
      )
    },
  })

  if (closedYearQuery.isLoading) {
    return <div className="py-8 text-center">Loading students...</div>
  }

  if (closedYearQuery.isError) {
    return (
      <div className="py-8 text-center text-red-600">
        Unable to load closed academic year students.
      </div>
    )
  }

  const selectedVisibleCount = visibleStudents.filter((student) =>
    student.id ? selectedStudents.includes(student.id) : false
  ).length
  const allVisibleStudentsSelected =
    visibleStudents.length > 0 &&
    selectedVisibleCount === visibleStudents.length

  return (
    <div className="mx-auto max-w-5xl space-y-3 rounded-2xl border border-slate-200 bg-white p-3 text-left text-slate-900 shadow-lg dark:border-slate-800 dark:bg-slate-900 dark:shadow-black/20 sm:p-4">
      <header className="flex flex-col gap-3 border-b border-slate-200 pb-3 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <GraduationCap
            className="mt-1 h-5 w-5 shrink-0 text-blue-700 dark:text-blue-300"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-xl font-semibold tracking-tight">
              Promote students
            </h2>
          </div>
        </div>
        <span className="w-fit rounded-full border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
          {!currentClassId
            ? 'No class selected'
            : isCurrentClassStudentsLoading
              ? 'Loading students…'
              : `${visibleStudents.length} students`}
        </span>
      </header>

      <section className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-4">
        <div className="mb-3">
          <h3 className="font-semibold">Promotion details</h3>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AppCombobox<IAcademicYear>
            value={effectiveNextAcademicId}
            dropDownWidth="w-full"
            dropdownPositionClass="absolute"
            label="Next academic year"
            name="nextAcademicId"
            required
            options={academicYearOptions}
            selected={
              academicYearOptions.find(
                (year) => year.Id === effectiveNextAcademicId
              ) ?? undefined
            }
            onSelect={(year) =>
              setSelectedNextAcademicId(year?.Id ?? '')
            }
            getLabel={(year) => year?.Name ?? ''}
            getValue={(year) => year?.Id ?? ''}
          />
          <AppCombobox<IClass>
            value={currentClassId}
            dropDownWidth="w-full"
            dropdownPositionClass="absolute"
            label="Current class"
            name="currentClassId"
            required
            options={classOptions}
            selected={
              classOptions.find(
                (schoolClass) => schoolClass.id === currentClassId
              ) ?? undefined
            }
            onSelect={(schoolClass) => {
              setCurrentClassId(schoolClass?.id ?? '')
              setCurrentSectionId('')
              setSelectedStudents([])
            }}
            getLabel={(schoolClass) =>
              schoolClass?.name || schoolClass?.id || ''
            }
            getValue={(schoolClass) => schoolClass?.id ?? ''}
          />
          {currentSections.length > 0 && (
            <div>
              <label
                htmlFor="current-class-section"
                className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Current section
              </label>
              <select
                id="current-class-section"
                value={effectiveCurrentSectionId}
                onChange={(event) => {
                  setCurrentSectionId(event.target.value)
                  setSelectedStudents([])
                }}
                className="h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="">All sections</option>
                {currentSections.map((section) => (
                  <option key={section.id} value={section.id}>
                    {section.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-3 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between sm:px-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              <UsersRound className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-semibold">Students</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {currentClassId
                  ? `${currentClassName}${effectiveCurrentSectionId ? ` · ${currentSections.find((section) => section.id === effectiveCurrentSectionId)?.name}` : ''}`
                  : 'Your selected class will appear here'}
              </p>
            </div>
          </div>
          <span className="w-fit rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {currentClassId
              ? `${selectedVisibleCount} of ${visibleStudents.length} selected`
              : 'Select a class'}
          </span>
        </div>

        {currentClassStudentsError && (
          <div
            role="alert"
            className="m-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-200"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <p>
              Unable to load students for this class:{' '}
              {currentClassStudentsError.message}
            </p>
          </div>
        )}

        {!currentClassId ? (
          <div className="m-3 flex flex-col items-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-8 text-center dark:border-slate-700 dark:bg-slate-950/40">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              <GraduationCap className="h-6 w-6" aria-hidden="true" />
            </span>
            <h4 className="mt-4 font-semibold">Choose a current class</h4>
            <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">
              Select a class above to load its students. No class is selected
              automatically.
            </p>
          </div>
        ) : isCurrentClassStudentsLoading ? (
          <div
            role="status"
            className="flex items-center justify-center gap-3 px-6 py-12 text-sm text-slate-500 dark:text-slate-400"
          >
            <LoaderCircle
              className="h-5 w-5 animate-spin text-blue-600"
              aria-hidden="true"
            />
            Loading students for {currentClassName}…
          </div>
        ) : !currentClassStudentsError && visibleStudents.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <UsersRound
              className="mx-auto h-8 w-8 text-slate-300 dark:text-slate-600"
              aria-hidden="true"
            />
            <p className="mt-3 font-medium">No students found</p>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {effectiveCurrentSectionId
                ? 'Try another section or choose All sections.'
                : 'This class does not have any students to promote.'}
            </p>
          </div>
        ) : !currentClassStudentsError && visibleStudents.length > 0 ? (
          <div className="p-2 sm:p-3">
            <label className="flex cursor-pointer items-center gap-3 rounded-lg px-2 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60">
              <input
                type="checkbox"
                aria-label="Select all visible students"
                checked={allVisibleStudentsSelected}
                onChange={(event) =>
                  setSelectedStudents(
                    event.target.checked
                      ? visibleStudents
                          .map((student) => student.id)
                          .filter((studentId): studentId is string =>
                            Boolean(studentId)
                          )
                      : []
                  )
                }
                className="h-4 w-4 rounded border-slate-300 accent-blue-600"
              />
              Select all students in this view
            </label>
            <div
              role="region"
              aria-label="Student list"
              tabIndex={0}
              className="mt-1 max-h-[19rem] space-y-1.5 overflow-y-auto overscroll-contain pr-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/30 sm:max-h-[21.5rem]"
            >
              {visibleStudents.map((student) => {
                const studentId = student.id ?? ''
                const studentName =
                  [
                    student.firstName,
                    student.middleName,
                    student.lastName,
                  ]
                    .filter(Boolean)
                    .join(' ')
                    .trim() || 'Unnamed student'
                const isSelected = selectedStudents.includes(studentId)
                const sectionName =
                  student.classSectionName || student.classSectionId

                return (
                  <label
                    key={studentId}
                    className={`flex cursor-pointer items-center gap-3 rounded-lg border p-2 transition sm:p-3 ${
                      isSelected
                        ? 'border-blue-300 bg-blue-50/80 shadow-sm dark:border-blue-700 dark:bg-blue-500/10'
                        : 'border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => studentId && toggleStudent(studentId)}
                      className="h-4 w-4 shrink-0 rounded border-slate-300 accent-blue-600"
                    />
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-sm font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                      {`${student.firstName?.charAt(0) ?? ''}${student.lastName?.charAt(0) ?? ''}` ||
                        'S'}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium text-slate-900 dark:text-white">
                        {studentName}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-slate-500 dark:text-slate-400">
                        {currentClassName}
                        {sectionName ? ` · ${sectionName}` : ''}
                        {student.admissionNumber
                          ? ` · ID ${student.admissionNumber}`
                          : ''}
                      </span>
                    </span>
                    {promotionList.some(
                      (item) => item.studentId === studentId
                    ) && (
                      <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
                        Added
                      </span>
                    )}
                  </label>
                )
              })}
            </div>
          </div>
        ) : null}
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-4">
        <div className="mb-3 flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-semibold">Choose the destination</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Pick the class and, if available, the section students will move to.
            </p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AppCombobox<IClass>
            value={targetClassId}
            dropDownWidth="w-full"
            dropdownPositionClass="absolute"
            label="Next class"
            name="targetClassId"
            required
            options={classOptions}
            selected={
              classOptions.find(
                (schoolClass) => schoolClass.id === targetClassId
              ) ?? undefined
            }
            onSelect={(schoolClass) => {
              setTargetClassId(schoolClass?.id ?? '')
              setTargetSectionId('')
            }}
            getLabel={(schoolClass) =>
              schoolClass?.name || schoolClass?.id || ''
            }
            getValue={(schoolClass) => schoolClass?.id ?? ''}
          />
          {targetSections.length > 0 && (
            <div>
              <label
                htmlFor="target-class-section"
                className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300"
              >
                Next section
              </label>
              <select
                id="target-class-section"
                value={targetSectionId}
                onChange={(event) => setTargetSectionId(event.target.value)}
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm shadow-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 dark:border-slate-700 dark:bg-slate-950"
              >
                <option value="">Select section</option>
                {targetSections.map((section) => (
                  <option key={section.id} value={section.id}>
                    {section.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
        {targetClassId && isTargetClassStudentsLoading && (
          <p
            role="status"
            className="mt-3 inline-flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400"
          >
            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
            Checking destination sections…
          </p>
        )}
        {targetClassStudentsError && (
          <p role="alert" className="mt-3 text-sm text-red-600 dark:text-red-400">
            Unable to load destination class sections:{' '}
            {targetClassStudentsError.message}
          </p>
        )}
        <button
          type="button"
          onClick={addToPromotionList}
          disabled={
            selectedStudents.length === 0 ||
            !targetClassId ||
            isTargetClassStudentsLoading ||
            Boolean(targetClassStudentsError)
          }
          className="mt-3 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-none dark:disabled:bg-slate-700 dark:disabled:text-slate-400"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          {isTargetClassStudentsLoading
            ? 'Loading sections…'
            : `Add ${selectedStudents.length} to promotion list`}
        </button>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              <UsersRound className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-semibold">Promotion list</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {promotionList.length
                  ? `${promotionList.length} student${promotionList.length === 1 ? '' : 's'} ready to promote`
                  : 'Students you add will appear here'}
              </p>
            </div>
          </div>
          {promotionList.length > 0 && (
            <span className="w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-300">
              {promotionList.length} selected
            </span>
          )}
        </div>

        {promotionList.length === 0 ? (
          <div className="mt-3 rounded-lg border border-dashed border-slate-200 bg-slate-50/70 px-3 py-4 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-950/40 dark:text-slate-400">
            Select students above and add them to build your promotion list.
          </div>
        ) : (
          <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
            {promotionList.map((item) => (
              <div
                key={item.studentId}
                className="flex items-center gap-3 py-3"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  <UsersRound className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">
                    {item.studentName}
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-slate-500 dark:text-slate-400">
                    {item.className}
                    {item.sectionName ? ` · ${item.sectionName}` : ''}
                  </span>
                </span>
                <button
                  type="button"
                  aria-label={`Remove ${item.studentName} from promotion list`}
                  onClick={() =>
                    setPromotionList((current) =>
                      current.filter(
                        (promotion) => promotion.studentId !== item.studentId
                      )
                    )
                  }
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 dark:hover:bg-red-500/10"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
        <button
          type="button"
          onClick={() => {
            if (!effectiveNextAcademicId) {
              toast.error('Next academic year is required')
              return
            }
            if (promotionList.length === 0) {
              toast.error('Add at least one student to the promotion list')
              return
            }
            promoteMutation.mutate({
              nextAcademicId: effectiveNextAcademicId,
              studentPromoteDetails: promotionList.map(
                ({ studentId, classId, classSectionId }) => ({
                  studentId,
                  classId,
                  classSectionId,
                })
              ),
            })
          }}
          disabled={promotionList.length === 0 || promoteMutation.isPending}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-700 to-indigo-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:from-blue-800 hover:to-indigo-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/20 disabled:cursor-not-allowed disabled:from-slate-300 disabled:to-slate-300 disabled:text-slate-500 disabled:shadow-none dark:disabled:from-slate-700 dark:disabled:to-slate-700 dark:disabled:text-slate-400 sm:w-auto"
        >
          {promoteMutation.isPending ? (
            <>
              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
              Promoting students…
            </>
          ) : (
            <>
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              Close year and promote {promotionList.length || ''}
            </>
          )}
        </button>
      </section>
    </div>
  )
}
