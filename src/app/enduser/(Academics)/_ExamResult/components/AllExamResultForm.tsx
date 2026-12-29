'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { IExamResult, IFilterExamResultByDate } from '../types/IExamResults'
import { SubmitHandler, useForm } from 'react-hook-form'
import Pagination from '@/components/Pagination'
import React from 'react'
import { ButtonElement } from '@/components/Buttons/ButtonElement'
import toast, { Toaster } from 'react-hot-toast'
import useErrorHandler from '@/components/helpers/ErrorHandling'
import { Toast } from '@/components/Toast/toast'
import { Edit, Filter, MoreVertical, Plus, Printer, RotateCcw, Trash, X } from 'lucide-react'
import EditExamResult from '../pages/Edit'
import DateRangeFilter, {
  DateRangeFilterRef,
} from '@/components/DateFilter/FilterComponent'
import { useFilterExamResultByDate, useRemoveExamResult } from '../hooks'
import { AppCombobox } from '@/components/Input/ComboBox'
import { usePermissions } from '@/context/auth/PermissionContext'
import useMenuPermissionData from '@/app/SuperAdmin/navigation/hooks/useMenuPermissionData'
import AddExamResult from '../pages/Add'
import DeleteComponents from '@/components/DeleteComponent/DeleteComponents'

import { useGetAllExams } from '../../Exam/hooks'
import SchoolMarkSheet from './SchoolMarkSheet'
import SchoolMarkSheetSecond from './SchoolMarkSheetSecond'
import NewGradeSheet from './NewGradeSheet'
import { IStudent } from '@/app/enduser/(StudentManagement)/Student/types/IStudents'
import { useGetStudentById } from '@/app/enduser/(StudentManagement)/Student/hooks' // Changed import
import { useGetAllClass } from '../../Class/hooks'

const formatStudentDisplayName = (s: IStudent | undefined) => {
  if (!s) return ''
  return [s.firstName, s.middleName, s.lastName]
    .filter(Boolean)
    .join(' ')
    .trim()
}

function paginationItems<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[]
  if (data == null || typeof data !== 'object') return []
  const o = data as { Items?: T[]; items?: T[] }
  if (Array.isArray(o.Items)) return o.Items
  if (Array.isArray(o.items)) return o.items
  return []
}

/** Filter/list APIs may serialize exam rows in PascalCase. */
type ApiExamResultRow = IExamResult & {
  StudentId?: string
  ExamId?: string
  Id?: string
}

const examResultStudentId = (row: ApiExamResultRow): string | undefined => {
  const v = row.studentId ?? row.StudentId
  if (v == null || String(v).trim() === '') return undefined
  return String(v)
}

const examResultExamId = (row: ApiExamResultRow): string | undefined => {
  const v = row.examId ?? row.ExamId
  if (v == null || String(v).trim() === '') return undefined
  return String(v)
}

const examResultRowId = (row: ApiExamResultRow): string | undefined =>
  row.id ?? row.Id

const examResultSelectionKey = (row: ApiExamResultRow): string => {
  const rowId = examResultRowId(row)
  if (rowId) return rowId
  return `${examResultExamId(row) ?? ''}:${examResultStudentId(row) ?? ''}`
}

interface ExamResultActionMenuProps {
  examResult: ApiExamResultRow
  canEdit: boolean
  canDelete: boolean
  onEdit: (examResult: ApiExamResultRow) => void
  onDelete: (examResult: ApiExamResultRow) => void
  onPrintSchoolMarksheet: (examResult: ApiExamResultRow) => void
  onPrintGradeSheet: (examResult: ApiExamResultRow) => void
  onPrintNewGradeSheet: (examResult: ApiExamResultRow) => void
}

const ExamResultActionMenu = ({
  examResult,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
  onPrintSchoolMarksheet,
  onPrintGradeSheet,
  onPrintNewGradeSheet,
}: ExamResultActionMenuProps) => {
  const [open, setOpen] = useState(false)
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({})
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  const calculatePosition = useCallback(() => {
    if (!buttonRef.current) return

    const rect = buttonRef.current.getBoundingClientRect()
    const menuHeight = 220
    const menuWidth = 210
    const openUpward = window.innerHeight - rect.bottom < menuHeight + 8

    setMenuStyle({
      position: 'fixed',
      right: window.innerWidth - rect.right,
      top: openUpward ? rect.top - menuHeight - 4 : rect.bottom + 4,
      width: menuWidth,
      zIndex: 9999,
    })
  }, [])

  useEffect(() => {
    if (!open) return

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setOpen(false)
      }
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }

    const updatePosition = () => calculatePosition()
    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)
    window.addEventListener('scroll', updatePosition, true)
    window.addEventListener('resize', updatePosition)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
      window.removeEventListener('scroll', updatePosition, true)
      window.removeEventListener('resize', updatePosition)
    }
  }, [open, calculatePosition])

  const runAction = (action: () => void) => {
    action()
    setOpen(false)
  }

  const rowId = examResultRowId(examResult)
  const studentId = examResultStudentId(examResult)
  const examId = examResultExamId(examResult)

  return (
    <div className="flex justify-center">
      <button
        ref={buttonRef}
        type="button"
        aria-label="Exam result actions"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => {
          if (!open) calculatePosition()
          setOpen((previous) => !previous)
        }}
        className="rounded-full p-2 transition-colors hover:bg-gray-100 dark:hover:bg-gray-700"
        title="Actions"
      >
        <MoreVertical size={18} className="text-gray-600 dark:text-gray-300" />
      </button>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          style={menuStyle}
          className="rounded-md border border-gray-200 bg-white py-1 shadow-lg dark:border-gray-700 dark:bg-gray-800"
        >
          {canEdit && (
            <button
              type="button"
              role="menuitem"
              disabled={!rowId}
              onClick={() => runAction(() => onEdit(examResult))}
              className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-gray-100 disabled:opacity-50 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              <Edit size={14} /> Edit
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              role="menuitem"
              disabled={!rowId}
              onClick={() => runAction(() => onDelete(examResult))}
              className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-red-600 transition-colors hover:bg-gray-100 disabled:opacity-50 dark:text-red-400 dark:hover:bg-gray-700"
            >
              <Trash size={14} /> Delete
            </button>
          )}
          <button
            type="button"
            role="menuitem"
            disabled={!studentId || !examId}
            onClick={() => runAction(() => onPrintSchoolMarksheet(examResult))}
            className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-gray-100 disabled:opacity-50 dark:text-gray-200 dark:hover:bg-gray-700"
          >
            <Printer size={14} /> School marksheet
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={!studentId || !examId}
            onClick={() => runAction(() => onPrintGradeSheet(examResult))}
            className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-gray-100 disabled:opacity-50 dark:text-gray-200 dark:hover:bg-gray-700"
          >
            <Printer size={14} /> Grade sheet
          </button>
          <button
            type="button"
            role="menuitem"
            disabled={!studentId || !examId}
            onClick={() => runAction(() => onPrintNewGradeSheet(examResult))}
            className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-gray-100 disabled:opacity-50 dark:text-gray-200 dark:hover:bg-gray-700"
          >
            <Printer size={14} /> New Grade Sheet
          </button>
        </div>
      )}
    </div>
  )
}

// Custom component to fetch and display student name by ID
const StudentNameCell = ({ studentId }: { studentId: string | undefined }) => {
  const { data: studentData, isLoading } = useGetStudentById(studentId || '')

  if (!studentId) return <span>—</span>
  if (isLoading) return <span className="text-gray-400">Loading...</span>
  if (!studentData) return <span>—</span>

  return <span>{formatStudentDisplayName(studentData)}</span>
}

const AllExamResultForm = () => {
  const [paginationParams, setPaginationParams] = useState({
    pageSize: 10,
    pageIndex: 1,
    isPagination: true,
  })
  type SearchParam = {
    pageSize: number
    pageIndex: number
    isPagination: boolean
  }
  const handleSearch = (params: SearchParam) => {
    params.pageSize = paginationParams.pageSize
    setPaginationParams(params)
  }
  const [showExamResults, setShowExamResults] = useState(false)
  const [addModal, setAddModal] = useState(false)
  const { menuStatus } = usePermissions()
  const { canEdit, canDelete, canAdd } = useMenuPermissionData(menuStatus)
  const [selectedId, setSelectedId] = useState<string>('')
  const [deleteTarget, setDeleteTarget] = useState<ApiExamResultRow | null>(null)

  const query = `?pageSize=${paginationParams.pageSize}&pageIndex=${paginationParams.pageIndex}&IsPagination=${paginationParams.isPagination}`
  const [params, setParams] = useState('')
  const { data: allExam } = useGetAllExams()
  const { data: allClass } = useGetAllClass('?IsPagination=false')

  const [showStudentPrint, setShowStudentPrint] = useState(false)
  const [showStudentPrintSecond, setShowStudentPrintSecond] = useState(false)
  const [showNewGradeSheet, setShowNewGradeSheet] = useState(false)
  const [showBulkPrint, setShowBulkPrint] = useState(false)
  const [bulkPrintFormat, setBulkPrintFormat] = useState<'school' | 'grade'>(
    'school'
  )
  const [selectedExamResults, setSelectedExamResults] = useState<
    ApiExamResultRow[]
  >([])
  const bulkPrintRef = useRef<HTMLDivElement>(null)
  const [selectedStudent, setSelectedStudent] = useState<string | null>('')
  const [selectedExamId, setSelectedExamId] = useState<string | null>(null)
  const [selectedExamResultId, setSelectedExamResultId] = useState<
    string | undefined
  >()

  const handleSubmit = useForm<SearchParam>({
    defaultValues: {},
  })
  const form = useForm<IFilterExamResultByDate>({
    defaultValues: {
      studentId: '',
      subjectId: '',
      startDate: '',
      endDate: '',
    },
  })

  const fullQuery = query + (params || '')

  const {
    data: filteredExamResult,
    refetch,
    isLoading,
  } = useFilterExamResultByDate(fullQuery)
  const examResultRows = paginationItems<ApiExamResultRow>(filteredExamResult)
  const selectableRows = examResultRows.filter(
    (row) => examResultStudentId(row) && examResultExamId(row)
  )
  const selectedKeys = new Set(selectedExamResults.map(examResultSelectionKey))
  const areVisibleRowsSelected =
    selectableRows.length > 0 &&
    selectableRows.every((row) => selectedKeys.has(examResultSelectionKey(row)))

  const toggleExamResultSelection = (row: ApiExamResultRow) => {
    const key = examResultSelectionKey(row)
    setSelectedExamResults((previous) =>
      previous.some((item) => examResultSelectionKey(item) === key)
        ? previous.filter((item) => examResultSelectionKey(item) !== key)
        : [...previous, row]
    )
  }

  const toggleVisibleExamResults = () => {
    setSelectedExamResults((previous) => {
      if (areVisibleRowsSelected) {
        const visibleKeys = new Set(selectableRows.map(examResultSelectionKey))
        return previous.filter((row) => !visibleKeys.has(examResultSelectionKey(row)))
      }

      const combined = new Map(
        previous.map((row) => [examResultSelectionKey(row), row])
      )
      selectableRows.forEach((row) =>
        combined.set(examResultSelectionKey(row), row)
      )
      return [...combined.values()]
    })
  }

  const handlePrintSelected = () => {
    if (selectedExamResults.length === 0) {
      toast.error('Select at least one exam result to print.')
      return
    }
    setShowBulkPrint(true)
  }

  const handlePrintSelectedMarksheets = () => {
    const pages = bulkPrintRef.current?.querySelectorAll('.marksheet-page')
    if (!pages?.length) {
      toast.error('Marksheet content is not ready to print.')
      return
    }

    const printWindow = window.open('', '_blank', 'width=1200,height=900')
    if (!printWindow) {
      toast.error('Popup blocked. Please allow popups for this site.')
      return
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8" />
          <title>Student Marksheets</title>
          <script src="https://cdn.tailwindcss.com"><\/script>
          <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
          <style>
            * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
            body { margin: 0; padding: 0; background: white; }
            .marksheet-page { break-after: page; page-break-after: always; }
            .marksheet-page:last-child { break-after: auto; page-break-after: auto; }
            @media print {
              @page { size: A4 portrait; margin: 0; }
              body { margin: 0; padding: 0; }
            }
          </style>
        </head>
        <body>
          ${Array.from(pages)
            .map((page) => page.outerHTML)
            .join('')}
          <script>
            window.onload = function() {
              setTimeout(function() { window.print(); }, 500);
            };
          <\/script>
        </body>
      </html>
    `)
    printWindow.document.close()
    printWindow.focus()
  }
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(
    null
  )

  useEffect(() => {
    refetch()
  }, [paginationParams, refetch])

  const { handleError, clearError } = useErrorHandler()
  const [openFilter, setOpenFilter] = useState(false)

  const onSubmit: SubmitHandler<IFilterExamResultByDate> = async (formData) => {
    clearError()
    try {
      const queryParams = [
        formData.studentId
          ? `studentId=${encodeURIComponent(formData.studentId)}`
          : null,
        formData.subjectId
          ? `subjectId=${encodeURIComponent(formData.subjectId)}`
          : null,
        formData.startDate
          ? `startDate=${encodeURIComponent(formData.startDate)}`
          : null,
        formData.endDate
          ? `endDate=${encodeURIComponent(formData.endDate)}`
          : null,
      ]
        .filter(Boolean)
        .join('&')
      const fullQuery = queryParams ? `&${queryParams}` : ''
      await toast.promise(
        (async () => {
          setParams(fullQuery)
          await refetch()
        })(),
        {
          loading: 'Fetching data...',
          success: 'Data fetched successfully!',
        }
      )
    } catch (error) {
      const errorMsg = handleError(error)
      Toast.error(errorMsg)
      console.error('Error during form submission:', error)
    }
  }

  const refForInput = useRef<HTMLInputElement>(null)
  useEffect(() => {
    refForInput.current?.focus()
  }, [])

  const formRef = useRef<DateRangeFilterRef>(null)
  const deleteExamResult = useRemoveExamResult()

  const handleDelete = async (id: string) => {
    try {
      await deleteExamResult.mutateAsync(id)
      toast.success('Exam result deleted successfully!')
      refetch()
    } catch {
      toast.error('Error deleting exam result.')
    }
  }

  const onClearClick = () => {
    refetch()
    setParams('')
    formRef.current?.handleClear()
    setSelectedStudentId('')
    form.reset()
  }

  return (
    <>
      <div className="md:px-4 px-4 ">
        <div className="overflow-x-auto bg-white dark:bg-[#353535] border border-gray-200 rounded-xl">
          <div className="flex flex-wrap w-full justify-between p-3 px-4 pt-4 items-center gap-3">
            <h1 className="text-xl font-semibold ">All ExamResults</h1>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <ButtonElement
                type="button"
                text="Filter"
                icon={<Filter size={14} />}
                onClick={() => setOpenFilter(!openFilter)}
                className="!bg-emerald-600 hover:!bg-emerald-700"
              />
              <ButtonElement
                type="button"
                text={`Print Selected${selectedExamResults.length ? ` (${selectedExamResults.length})` : ''}`}
                icon={<Printer size={14} />}
                onClick={handlePrintSelected}
                disabled={selectedExamResults.length === 0}
                className="!bg-blue-600 hover:!bg-blue-700 disabled:opacity-50"
              />
              {canAdd && (
                <ButtonElement
                  icon={<Plus size={24} />}
                  type="button"
                  text="Add New ExamResult"
                  onClick={() => setAddModal(true)}
                  className="!text-md !font-bold"
                />
              )}
            </div>
          </div>
          {openFilter && (
            <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="grid grid-cols-1 items-end gap-3 xl:grid-cols-[minmax(390px,1fr)_minmax(220px,0.65fr)_auto]"
              >
                <div className="min-w-0">
                  <DateRangeFilter
                    ref={formRef}
                    form={form}
                    onSubmit={onSubmit}
                    setParams={setParams}
                  />
                </div>

                <div className="min-w-0">
                  <input
                    type="text"
                    placeholder="Enter Student ID"
                    className="h-10 w-full rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    value={selectedStudentId || ''}
                    onChange={(e) => {
                      const id = e.target.value
                      setSelectedStudentId(id)
                      form.setValue('studentId', id)
                    }}
                  />
                </div>

                <div className="flex gap-2">
                  <ButtonElement
                    type="submit"
                    text="Filter"
                    icon={<Filter size={14} />}
                    className="!bg-emerald-600 hover:!bg-emerald-700 transition-all duration-150"
                  />
                  <ButtonElement
                    type="button"
                    text="Clear"
                    icon={<RotateCcw size={14} />}
                    onClick={onClearClick}
                    className="!bg-gray-500 hover:!bg-gray-600 transition-all duration-150"
                  />
                </div>
              </form>
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-gray-50 dark:text-white text-gray-700 dark:bg-[#80878c] uppercase text-sm font-semibold border-b border-gray-200">
                  <th className="px-3 py-3 text-center w-[48px]">
                    <input
                      type="checkbox"
                      aria-label="Select all exam results on this page"
                      checked={areVisibleRowsSelected}
                      onChange={toggleVisibleExamResults}
                    />
                  </th>
                  <th className="px-4 py-3 text-left w-[60px]">S.N</th>
                  <th className="px-4 py-3">Exam Name</th>
                  <th className="px-4 py-3">Student Name</th>
                  <th className="px-4 py-3">Remarks</th>
                  <th className="px-4 py-3 text-center w-[280px]">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="p-4 text-center text-gray-500">
                      Loading ExamResults...
                    </td>
                  </tr>
                ) : examResultRows.length > 0 ? (
                  examResultRows.map(
                    (ExamResult: ApiExamResultRow, index: number) => {
                      const sid = examResultStudentId(ExamResult)
                      const eid = examResultExamId(ExamResult)
                      return (
                        <tr
                          key={examResultRowId(ExamResult) ?? index}
                          className="hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors border-b border-gray-100 dark:text-gray-100 text-gray-700"
                        >
                          <td className="py-3 px-3 text-center">
                            <input
                              type="checkbox"
                              aria-label={`Select marksheet for ${sid ?? 'student'}`}
                              checked={selectedKeys.has(
                                examResultSelectionKey(ExamResult)
                              )}
                              disabled={!sid || !eid}
                              onChange={() =>
                                toggleExamResultSelection(ExamResult)
                              }
                            />
                          </td>
                          <td className="py-3 px-4">{index + 1}</td>
                          <td className="py-3 px-4">
                            {
                              (() => {
                                const exam = paginationItems<{
                                  id?: string
                                  name?: string
                                  classId?: string
                                  ClassId?: string
                                  className?: string
                                  ClassName?: string
                                }>(allExam).find(
                                  (item) => String(item.id) === String(eid)
                                )
                                if (!exam) return 'Unnamed exam'

                                const examName = exam.name?.trim() ?? ''
                                const examClassId =
                                  exam.classId ?? exam.ClassId ?? ''
                                const className =
                                  exam.className ??
                                  exam.ClassName ??
                                  allClass?.Items?.find(
                                    (classItem) =>
                                      String(classItem.id) ===
                                      String(examClassId)
                                  )?.name ??
                                  ''

                                return className
                                  ? `${examName} - ${className}`
                                  : examName
                              })()
                            }
                          </td>
                          <td className="py-3 px-4">
                            {/* Using the new StudentNameCell component with useGetStudentById */}
                            <StudentNameCell studentId={sid} />
                          </td>
                          <td className="px-2 md:px-4">{ExamResult.remarks}</td>
                          <td className="py-3 px-4">
                            <ExamResultActionMenu
                              examResult={ExamResult}
                              canEdit={canEdit}
                              canDelete={canDelete}
                              onEdit={(selectedExamResult) => {
                                setSelectedId(
                                  examResultRowId(selectedExamResult) ?? ''
                                )
                                setShowExamResults(true)
                              }}
                              onDelete={setDeleteTarget}
                              onPrintSchoolMarksheet={(selectedExamResult) => {
                                setSelectedExamId(
                                  examResultExamId(selectedExamResult) ?? null
                                )
                                setSelectedStudent(
                                  examResultStudentId(selectedExamResult) ?? ''
                                )
                                setShowStudentPrint(true)
                              }}
                              onPrintGradeSheet={(selectedExamResult) => {
                                setSelectedExamId(
                                  examResultExamId(selectedExamResult) ?? null
                                )
                                setSelectedStudent(
                                  examResultStudentId(selectedExamResult) ?? ''
                                )
                                setShowStudentPrintSecond(true)
                              }}
                              onPrintNewGradeSheet={(selectedExamResult) => {
                                setSelectedExamId(
                                  examResultExamId(selectedExamResult) ?? null
                                )
                                setSelectedStudent(
                                  examResultStudentId(selectedExamResult) ?? ''
                                )
                                setSelectedExamResultId(
                                  examResultRowId(selectedExamResult)
                                )
                                setShowNewGradeSheet(true)
                              }}
                            />
                          </td>
                        </tr>
                      )
                    }
                  )
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="p-4 text-center text-gray-500 italic"
                    >
                      No ExamResults found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {showBulkPrint && (
            <div className="fixed inset-0 z-[9999] bg-black/50 flex items-center justify-center p-4">
              <div className="bg-white rounded-lg w-full max-w-6xl max-h-[92vh] overflow-auto shadow-2xl">
                <div className="sticky top-0 z-10 bg-white border-b p-4 flex flex-wrap justify-between items-center gap-3">
                  <h2 className="text-lg font-semibold">
                    Print Preview - {selectedExamResults.length} Marksheet(s)
                  </h2>
                  <div className="flex flex-wrap items-center gap-2">
                    <ButtonElement
                      type="button"
                      text="School Marksheet"
                      onClick={() => setBulkPrintFormat('school')}
                      className={
                        bulkPrintFormat === 'school'
                          ? '!bg-blue-600'
                          : '!bg-gray-500'
                      }
                    />
                    <ButtonElement
                      type="button"
                      text="Grade Sheet"
                      onClick={() => setBulkPrintFormat('grade')}
                      className={
                        bulkPrintFormat === 'grade'
                          ? '!bg-blue-600'
                          : '!bg-gray-500'
                      }
                    />
                    <ButtonElement
                      type="button"
                      text="Print All"
                      icon={<Printer size={14} />}
                      onClick={handlePrintSelectedMarksheets}
                      className="!bg-emerald-600"
                    />
                    <button
                      type="button"
                      aria-label="Close marksheet preview"
                      onClick={() => setShowBulkPrint(false)}
                      className="text-gray-500 hover:text-gray-700"
                    >
                      <X size={22} />
                    </button>
                  </div>
                </div>
                <div ref={bulkPrintRef} className="space-y-6 p-5">
                  {selectedExamResults.map((row) => {
                    const studentId = examResultStudentId(row)
                    const examId = examResultExamId(row)
                    if (!studentId || !examId) return null

                    return bulkPrintFormat === 'school' ? (
                      <SchoolMarkSheet
                        key={examResultSelectionKey(row)}
                        studentId={studentId}
                        examId={examId}
                        onClose={() => undefined}
                        printOnly
                      />
                    ) : (
                      <SchoolMarkSheetSecond
                        key={examResultSelectionKey(row)}
                        studentId={studentId}
                        examId={examId}
                        onClose={() => undefined}
                        printOnly
                      />
                    )
                  })}
                </div>
              </div>
            </div>
          )}
          {/* First Print Modal - SchoolMarkSheet */}
          {showStudentPrint && selectedStudent && selectedExamId && (
            <SchoolMarkSheet
              studentId={selectedStudent}
              examId={selectedExamId}
              onClose={() => setShowStudentPrint(false)}
            />
          )}
          {/* Second Print Modal - SchoolMarkSheetSecond */}
          {showStudentPrintSecond && selectedStudent && selectedExamId && (
            <SchoolMarkSheetSecond
              studentId={selectedStudent}
              examId={selectedExamId}
              onClose={() => setShowStudentPrintSecond(false)}
            />
          )}
          {showNewGradeSheet && selectedStudent && selectedExamId && (
            <NewGradeSheet
              studentId={selectedStudent}
              examId={selectedExamId}
              examResultId={selectedExamResultId}
              onClose={() => setShowNewGradeSheet(false)}
            />
          )}
          {showExamResults && selectedId && (
            <EditExamResult
              ExamResultId={selectedId}
              visible={showExamResults}
              onClose={() => setShowExamResults(false)}
            />
          )}
          <DeleteComponents
            visible={Boolean(deleteTarget)}
            id={deleteTarget ? examResultRowId(deleteTarget) ?? '' : ''}
            title="Delete Exam Result"
            description="Are you sure you want to delete this ExamResult?"
            onClose={() => setDeleteTarget(null)}
            onConfirm={handleDelete}
          />
          <AddExamResult
            visible={addModal}
            onClose={() => setAddModal(false)}
          />
        </div>
        {examResultRows.length > 0 && (
          <div className="mt-4">
            <Pagination
              form={handleSubmit}
              pagination={{
                currentPage: Array.isArray(filteredExamResult)
                  ? 1
                  : (filteredExamResult?.PageIndex ?? 1),
                firstPage: Array.isArray(filteredExamResult)
                  ? 1
                  : (filteredExamResult?.FirstPage ?? 1),
                lastPage: Array.isArray(filteredExamResult)
                  ? 1
                  : (filteredExamResult?.LastPage ?? 1),
                nextPage: Array.isArray(filteredExamResult)
                  ? 1
                  : (filteredExamResult?.NextPage ?? 1),
                previousPage: Array.isArray(filteredExamResult)
                  ? 1
                  : (filteredExamResult?.PreviousPage ?? 1),
              }}
              handleSearch={handleSearch}
            />
          </div>
        )}
      </div>
    </>
  )
}

export default AllExamResultForm
