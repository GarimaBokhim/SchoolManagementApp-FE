'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import { IFilterHistory, IHistory } from '../types/IHistory'
import { SubmitHandler, useForm } from 'react-hook-form'
import Pagination from '@/components/Pagination'
import React from 'react'
import { ButtonElement } from '@/components/Buttons/ButtonElement'
import toast, { Toaster } from 'react-hot-toast'
import useErrorHandler from '@/components/helpers/ErrorHandling'
import { Toast } from '@/components/Toast/toast'
import { Edit, Filter, MoreVertical, Plus, RotateCcw, Trash } from 'lucide-react'
import DateRangeFilter, {
  DateRangeFilterRef,
} from '@/components/DateFilter/FilterComponent'
import { useFilterHistoryByDate, useRemoveHistory } from '../hooks'
import { AppCombobox } from '@/components/Input/ComboBox'
import { usePermissions } from '@/context/auth/PermissionContext'
import useMenuPermissionData from '@/app/SuperAdmin/navigation/hooks/useMenuPermissionData'
import AddHistory from '../pages/Add'
import EditItemHistory from '../pages/Edit'
import { useGetAllSchoolItems } from '../../_SchoolItem/hooks'
import DeleteComponents from '@/components/DeleteComponent/DeleteComponents'

interface HistoryActionMenuProps {
  history: IHistory
  canEdit: boolean
  canDelete: boolean
  onEdit: (history: IHistory) => void
  onDelete: (history: IHistory) => void
}

const HistoryActionMenu = ({
  history,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
}: HistoryActionMenuProps) => {
  const [open, setOpen] = useState(false)
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({})
  const buttonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  const calculatePosition = useCallback(() => {
    if (!buttonRef.current) return

    const rect = buttonRef.current.getBoundingClientRect()
    const menuHeight = 88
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
        aria-label="History actions"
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
              disabled={!history.id}
              onClick={() => runAction(() => onEdit(history))}
              className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-gray-100 disabled:opacity-50 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              <Edit size={14} /> Edit
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              role="menuitem"
              disabled={!history.id}
              onClick={() => runAction(() => onDelete(history))}
              className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-red-600 transition-colors hover:bg-gray-100 disabled:opacity-50 dark:text-red-400 dark:hover:bg-gray-700"
            >
              <Trash size={14} /> Delete
            </button>
          )}
        </div>
      )}
    </div>
  )
}

const AllHistoryForm = () => {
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

  const [addModal, setAddModal] = useState(false)
  const [editModal, setEditModal] = useState(false)
  const [selectedHistoryId, setSelectedHistoryId] = useState<string>('')

  const { menuStatus } = usePermissions()
  const { canAdd, canEdit, canDelete } = useMenuPermissionData(menuStatus)

  const query = `?pageSize=${paginationParams.pageSize}&pageIndex=${paginationParams.pageIndex}&IsPagination=${paginationParams.isPagination}`
  const [params, setParams] = useState('')
  const { data: allSchoolItem } = useGetAllSchoolItems()
  const [selectedSchoolItem, setSelectedSchoolItem] = useState<string | null>('')
  const fullQuery = query + (params || '')

  const {
    data: filteredHistory,
    refetch,
    isLoading,
  } = useFilterHistoryByDate(fullQuery)

  useEffect(() => {
    refetch()
  }, [paginationParams, refetch])

  const filterForm = useForm<IFilterHistory>({
    defaultValues: {
      schoolItemId: '',
      startDate: '',
      endDate: '',
    },
  })

  const itemStatus = [
    { id: 1, name: 'Available' },
    { id: 2, name: 'Damaged' },
    { id: 3, name: 'Replaced' },
    { id: 4, name: 'Lost' },
    { id: 5, name: 'Disposed' },
  ]

  const { handleError, clearError } = useErrorHandler()
  const [openFilter, setOpenFilter] = useState(false)

  const onSubmit: SubmitHandler<IFilterHistory> = async (formData) => {
    clearError()
    try {
      const queryParams = [
        formData.schoolItemId
          ? `schoolItemId=${encodeURIComponent(formData.schoolItemId)}`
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

  const removeHistory = useRemoveHistory()
  const [deleteTarget, setDeleteTarget] = useState<IHistory | null>(null)
  const handleDelete = async (id: string) => {
    try {
      await removeHistory.mutateAsync(id)
      toast.success('History deleted successfully!')
      await refetch()
    } catch (error) {
      const errorMsg = handleError(error)
      Toast.error(errorMsg)
    }
  }

  const handleEditClick = (history: IHistory) => {
    setSelectedHistoryId(history.id ?? '')
    setEditModal(true)
  }

  const onClearClick = () => {
    refetch()
    setParams('')
    setSelectedSchoolItem('')
    formRef.current?.handleClear()
    filterForm.reset()
  }

  const handleAddModalClose = () => {
    setAddModal(false)
    refetch()
  }

  const handleEditModalClose = () => {
    setEditModal(false)
    setSelectedHistoryId('')
    refetch()
  }

  return (
    <>
      <Toaster position="top-right" />
      <div className="p-4 sm:p-6">
        <div className="bg-white dark:bg-[#353535] border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <div className="flex w-full justify-between p-3 px-4 pt-4 items-center">
            <h1 className="text-xl font-semibold">All History</h1>
            <div className="flex flex-wrap gap-2 justify-end">
              <ButtonElement
                type="button"
                text="Filter"
                icon={<Filter size={14} />}
                onClick={() => setOpenFilter(!openFilter)}
                className="!bg-emerald-600 hover:!bg-emerald-700"
              />
              {canAdd && (
                <ButtonElement
                  icon={<Plus size={18} />}
                  type="button"
                  text="Add New"
                  onClick={() => setAddModal(true)}
                  className="!font-semibold"
                />
              )}
            </div>
          </div>

          {openFilter && (
            <div className="bg-white dark:bg-[#2c2c2c] p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 mb-6">
              <form
                onSubmit={filterForm.handleSubmit(onSubmit)}
                className="flex flex-col lg:flex-row lg:flex-wrap gap-4"
              >
                <DateRangeFilter
                  ref={formRef}
                  form={filterForm}
                  onSubmit={onSubmit}
                  setParams={setParams}
                />
                <div className="flex-1 min-w-[240px]">
                  <AppCombobox
                    value={selectedSchoolItem}
                    dropDownWidth="w-full"
                    dropdownPositionClass="absolute"
                    label="School Item"
                    name="schoolItemId"
                    form={filterForm}
                    options={allSchoolItem?.Items}
                    selected={
                      allSchoolItem?.Items?.find(
                        (g) => g.id === selectedSchoolItem
                      ) || null
                    }
                    onSelect={(group) => {
                      setSelectedSchoolItem(group?.id ?? null)
                      filterForm.setValue('schoolItemId', group?.id ?? '')
                    }}
                    getLabel={(g) => g?.name ?? ''}
                    getValue={(g) => g?.id ?? ''}
                  />
                </div>

                <div className="flex gap-2 mt-2 sm:mt-0 lg:ml-auto">
                  <ButtonElement
                    type="submit"
                    text="Filter"
                    icon={<Filter size={14} />}
                    className="!bg-emerald-600 hover:!bg-emerald-700"
                  />
                  <ButtonElement
                    type="button"
                    text="Clear"
                    icon={<RotateCcw size={14} />}
                    onClick={onClearClick}
                    className="!bg-gray-500 hover:!bg-gray-600"
                  />
                </div>
              </form>
            </div>
          )}

          <div className="overflow-x-auto bg-white dark:bg-[#353535] border border-gray-200 dark:border-gray-700 rounded-xl">
            <table className="min-w-full text-xs sm:text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-[#80878c] text-gray-700 dark:text-white uppercase font-semibold border-b border-gray-200">
                  <th className="px-4 py-3">S.N</th>
                  <th className="px-4 py-3">School Item</th>
                  <th className="px-4 py-3">Prev Status</th>
                  <th className="px-4 py-3">Current Status</th>
                  <th className="px-4 py-3">Remarks</th>
                  <th className="px-4 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="p-4 text-center text-gray-500 dark:text-gray-300">
                      Loading History...
                    </td>
                  </tr>
                ) : filteredHistory?.Items?.length ? (
                  filteredHistory.Items.map((History: IHistory, index: number) => (
                    <tr
                      key={index}
                      className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors border-b border-gray-100 dark:border-gray-600 text-gray-700 dark:text-gray-100"
                    >
                      <td className="py-3 px-4">{index + 1}</td>
                      <td className="py-3 px-4">
                        {
                          allSchoolItem?.Items?.find(
                            (i) => i.id === History.schoolItemId
                          )?.name
                        }
                      </td>
                      <td className="py-3 px-4">
                        {
                          itemStatus.find(
                            (i) => i.id === History.previousStatus
                          )?.name
                        }
                      </td>
                      <td className="py-3 px-4">
                        {
                          itemStatus.find(
                            (i) => i.id === History.currentStatus
                          )?.name
                        }
                      </td>
                      <td className="py-3 px-4">{History.remarks}</td>
                      <td className="py-3 px-4 text-center">
                        <HistoryActionMenu
                          history={History}
                          canEdit={canEdit}
                          canDelete={canDelete}
                          onEdit={handleEditClick}
                          onDelete={setDeleteTarget}
                        />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="p-4 text-center text-gray-500 italic">
                      No History found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {filteredHistory && filteredHistory?.Items?.length > 0 && (
          <div className="mt-4">
            <Pagination
              form={filterForm}
              pagination={{
                currentPage: filteredHistory?.PageIndex ?? 1,
                firstPage: filteredHistory?.FirstPage ?? 1,
                lastPage: filteredHistory?.LastPage ?? 1,
                nextPage: filteredHistory?.NextPage ?? 1,
                previousPage: filteredHistory?.PreviousPage ?? 1,
              }}
              handleSearch={handleSearch}
            />
          </div>
        )}

        <AddHistory visible={addModal} onClose={handleAddModalClose} />

        <DeleteComponents
          visible={Boolean(deleteTarget)}
          id={deleteTarget?.id ?? ''}
          title="Delete History"
          description="Are you sure you want to delete this History?"
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
        />

        {editModal && selectedHistoryId && (
          <EditItemHistory
            visible={editModal}
            historyId={selectedHistoryId}
            onClose={handleEditModalClose}
          />
        )}
      </div>
    </>
  )
}

export default AllHistoryForm