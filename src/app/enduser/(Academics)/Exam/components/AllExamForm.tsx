'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { IExam, IFilterExamByDate } from '../types/IExams'
import { SubmitHandler, useForm } from 'react-hook-form'
import Pagination from '@/components/Pagination'
import React from 'react'
import { ButtonElement } from '@/components/Buttons/ButtonElement'
import toast, { Toaster } from 'react-hot-toast'
import useErrorHandler from '@/components/helpers/ErrorHandling'
import { Toast } from '@/components/Toast/toast'
import { Edit, Filter, MoreVertical, Plus, Printer, RotateCcw, Trash } from 'lucide-react'
import EditExam from '../pages/Edit'
import DateRangeFilter, {
  DateRangeFilterRef,
} from '@/components/DateFilter/FilterComponent'
import { useFilterExamByDate, useGetAllExams, useRemoveExam } from '../hooks'
import { AppCombobox } from '@/components/Input/ComboBox'
import { usePermissions } from '@/context/auth/PermissionContext'
import useMenuPermissionData from '@/app/SuperAdmin/navigation/hooks/useMenuPermissionData'
import AddExam from '../pages/Add'
import DeleteComponents from '@/components/DeleteComponent/DeleteComponents'
import PrintAdmitCard from './printcard'
import { useGetAllClass } from '../../Class/hooks'
import DateConverter from '@/components/DatePicker/DateConverter'

interface ExamActionMenuProps {
  exam: IExam
  canEdit: boolean
  canDelete: boolean
  onEdit: (exam: IExam) => void
  onDelete: (exam: IExam) => void
  onPrintAdmitCard: (exam: IExam) => void
}

const ExamActionMenu = ({
  exam,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
  onPrintAdmitCard,
}: ExamActionMenuProps) => {
  const [open, setOpen] = useState(false)
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({})
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  const calculatePosition = useCallback(() => {
    if (!buttonRef.current) return

    const rect = buttonRef.current.getBoundingClientRect()
    const menuHeight = 132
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

  return (
    <div className="flex justify-center">
      <button
        ref={buttonRef}
        type="button"
        aria-label={`Actions for ${exam.name}`}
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
              disabled={!exam.id}
              onClick={() => runAction(() => onEdit(exam))}
              className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-gray-100 disabled:opacity-50 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              <Edit size={14} /> Edit
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              role="menuitem"
              disabled={!exam.id}
              onClick={() => runAction(() => onDelete(exam))}
              className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-red-600 transition-colors hover:bg-gray-100 disabled:opacity-50 dark:text-red-400 dark:hover:bg-gray-700"
            >
              <Trash size={14} /> Delete
            </button>
          )}
          <button
            type="button"
            role="menuitem"
            disabled={!exam.id}
            onClick={() => runAction(() => onPrintAdmitCard(exam))}
            className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-gray-100 disabled:opacity-50 dark:text-gray-200 dark:hover:bg-gray-700"
          >
            <Printer size={14} /> Print admit card
          </button>
        </div>
      )}
    </div>
  )
}

const AllExamForm = () => {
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
  const [showExams, setShowExams] = useState(false)
  const [addModal, setAddModal] = useState(false)
  const { menuStatus } = usePermissions()
  const { canEdit, canDelete, canAdd } = useMenuPermissionData(menuStatus)
  const [selectedId, setSelectedId] = useState<string>('')
  const [deleteTarget, setDeleteTarget] = useState<IExam | null>(null)
  const [showAdmitCard, setShowAdmitCard] = useState(false)
  const [selectedExamForAdmitCard, setSelectedExamForAdmitCard] = useState<IExam | null>(null)

  // Fetch all classes to map class IDs to class names
  const { data: allClasses } = useGetAllClass()

  // Create a mapping from class ID to class name
  const classMap = new Map<string, string>()
  allClasses?.Items?.forEach((classItem) => {
    if (classItem.id && classItem.name) {
      classMap.set(classItem.id, classItem.name)
    }
  })

  const query = `?pageSize=${paginationParams.pageSize}&pageIndex=${paginationParams.pageIndex}&IsPagination=${paginationParams.isPagination}`
  const [params, setParams] = useState('')
  const handleSubmit = useForm<SearchParam>({
    defaultValues: {},
  })
  const form = useForm<IFilterExamByDate>({
    defaultValues: {
      name: '',
      startDate: '',
      endDate: '',
    },
  })
  const fullQuery = query + (params || '')

  const {
    data: filteredExam,
    refetch,
    isLoading,
  } = useFilterExamByDate(fullQuery)
  const { data: allExams } = useGetAllExams()
  const [selectedExamName, setSelectedExamName] = useState<string | null>(null)

  useEffect(() => {
    refetch()
  }, [paginationParams, refetch])
  const { handleError, clearError } = useErrorHandler()
  const [openFilter, setOpenFilter] = useState(false)
  const onSubmit: SubmitHandler<IFilterExamByDate> = async (formData) => {
    clearError()
    try {
      const queryParams = [
        formData.name ? `name=${encodeURIComponent(formData.name)}` : null,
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
  const deleteExam = useRemoveExam()
  const handleDelete = async (id: string) => {
    try {
      await deleteExam.mutateAsync(id)
      toast.success('Exam deleted successfully!')
      refetch()
    } catch {
      toast.error('Error deleting exam.')
    }
  }
  const onClearClick = () => {
    refetch()
    setParams('')
    formRef.current?.handleClear()
    setSelectedExamName('')
    form.reset()
  }

  // Helper function to get class name from class ID
  const getClassName = (classId: string) => {
    return classMap.get(classId) || classId || 'N/A'
  }

  return (
    <>
      <div className="px-2 md:px-4">
        <div className="overflow-x-auto bg-white dark:bg-[#353535] border border-gray-200 rounded-xl">

          <div className="flex flex-col md:flex-row w-full justify-between p-3 px-4 pt-4 items-start md:items-center gap-3">
            <h1 className="text-lg md:text-xl font-semibold">All Exams</h1>
            <div className="flex flex-wrap md:flex-nowrap items-center gap-2 md:space-x-3">
              <ButtonElement
                type="button"
                text="Filter"
                icon={<Filter size={14} />}
                onClick={() => setOpenFilter(!openFilter)}
                className="!bg-emerald-600 hover:!bg-emerald-700 text-sm md:text-base"
              />
              {canAdd && (
                <ButtonElement
                  icon={<Plus size={20} />}
                  type="button"
                  text="Add New Exam"
                  onClick={() => setAddModal(true)}
                  className="!text-sm md:!text-md !font-bold"
                />
              )}
            </div>
          </div>
          {openFilter && (
            <div className="mb-6 bg-white p-5 rounded-2xl shadow-sm border border-gray-200">
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="flex flex-wrap items-end gap-4 md:gap-6"
              >
                <DateRangeFilter
                  ref={formRef}
                  form={form}
                  onSubmit={onSubmit}
                  setParams={setParams}
                />
                <div className="flex-1 min-w-[240px]">
                  <AppCombobox
                    dropDownWidth="w-[25rem]"
                    label="Exam Name"
                    name="name"
                    form={form}
                    dropdownPositionClass="fixed"
                    value={selectedExamName}
                    options={allExams?.Items ?? []}
                    selected={
                      allExams
                        ? (allExams?.Items?.find(
                          (g) => g.name === selectedExamName
                        ) ?? null)
                        : null
                    }
                    onSelect={(user) => setSelectedExamName(user?.name ?? '')}
                    getLabel={(g) => g?.name ?? ''}
                    getValue={(g) => g?.name ?? ''}
                  />
                </div>
                <div className="flex gap-2 ml-auto">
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

          {/* Table Section */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs sm:text-sm md:text-base">
              <thead>
                <tr className="bg-gray-50 dark:text-white text-gray-700 dark:bg-[#80878c] uppercase text-[10px] sm:text-xs md:text-sm font-semibold border-b border-gray-200">
                  <th className="px-2 md:px-4 py-3 text-left w-[50px] md:w-[60px]">
                    S.N
                  </th>
                  <th className="px-2 md:px-4 py-3 text-left">Exam Name</th>
                  <th className="px-2 md:px-4 py-3 text-left">Total Mark</th>
                  <th className="px-2 md:px-4 py-3 text-left">Class Name</th>
                  <th className="px-2 md:px-4 py-3 text-left">Exam Date</th>
                  <th className="px-2 md:px-4 py-3 text-center w-[140px] md:w-[180px]">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="p-4 text-center text-gray-500">
                      Loading Exams...
                    </td>
                  </tr>
                ) : filteredExam?.Items?.length ? (
                  filteredExam?.Items.map((Exam: IExam, index: number) => (
                    <tr
                      key={index}
                      className="hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors border-b border-gray-100 dark:text-gray-100 text-gray-700"
                    >
                      <td className="py-3 px-2 md:px-4">{index + 1}</td>
                      <td className="py-3 px-2 md:px-4 break-words max-w-[120px] sm:max-w-none">
                        {Exam.name}
                      </td>
                      <td className="py-3 px-2 md:px-4">{Exam.totalMarks}</td>
                      <td className="py-3 px-2 md:px-4">
                        {getClassName(Exam.classId)}
                      </td>
                      <td className="py-3 px-2 md:px-4">
                        {Exam.examDate ? (
                          <DateConverter date={
                            Exam.examDate instanceof Date
                              ? Exam.examDate.toISOString()
                              : String(Exam.examDate)
                          } />
                        ) : (
                          'N/A'
                        )}
                      </td>
                      <td className="py-3 px-2 md:px-4">
                        <ExamActionMenu
                          exam={Exam}
                          canEdit={canEdit}
                          canDelete={canDelete}
                          onEdit={(selectedExam) => {
                            setSelectedId(selectedExam.id ?? '')
                            setShowExams(true)
                          }}
                          onDelete={setDeleteTarget}
                          onPrintAdmitCard={(selectedExam) => {
                            setSelectedExamForAdmitCard(selectedExam)
                            setShowAdmitCard(true)
                          }}
                        />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="p-4 text-center text-gray-500 italic text-sm"
                    >
                      No Exams found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {showExams && selectedId && (
            <EditExam
              ExamId={selectedId}
              visible={showExams}
              onClose={() => setShowExams(false)}
            />
          )}
          <DeleteComponents
            visible={Boolean(deleteTarget)}
            id={deleteTarget?.id ?? ''}
            title="Delete Exam"
            description="Are you sure you want to delete this Exam?"
            onClose={() => setDeleteTarget(null)}
            onConfirm={handleDelete}
          />
          {selectedExamForAdmitCard?.id && (
            <PrintAdmitCard
              ExamId={selectedExamForAdmitCard.id}
              isOpen={showAdmitCard}
              onOpenChange={(open) => {
                setShowAdmitCard(open)
                if (!open) setSelectedExamForAdmitCard(null)
              }}
              showTrigger={false}
            />
          )}
          <AddExam visible={addModal} onClose={() => setAddModal(false)} />
        </div>

        {/* Pagination */}
        {filteredExam?.Items && filteredExam?.Items.length > 0 && (
          <div className="mt-4">
            <Pagination
              form={handleSubmit}
              pagination={{
                currentPage: Array.isArray(filteredExam)
                  ? 1
                  : (filteredExam?.PageIndex ?? 1),
                firstPage: Array.isArray(filteredExam)
                  ? 1
                  : (filteredExam?.FirstPage ?? 1),
                lastPage: Array.isArray(filteredExam)
                  ? 1
                  : (filteredExam?.LastPage ?? 1),
                nextPage: Array.isArray(filteredExam)
                  ? 1
                  : (filteredExam?.NextPage ?? 1),
                previousPage: Array.isArray(filteredExam)
                  ? 1
                  : (filteredExam?.PreviousPage ?? 1),
              }}
              handleSearch={handleSearch}
            />
          </div>
        )}
      </div>
    </>
  )
}

export default AllExamForm
