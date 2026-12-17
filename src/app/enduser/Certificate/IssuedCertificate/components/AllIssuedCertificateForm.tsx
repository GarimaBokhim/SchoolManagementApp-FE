'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  IIssuedCertificate,
  IFilterIssuedCertificateByDate,
} from '../types/IIssuedCertificate'

import { SubmitHandler, useForm } from 'react-hook-form'
import Pagination from '@/components/Pagination'
import React from 'react'
import { ButtonElement } from '@/components/Buttons/ButtonElement'
import toast, { Toaster } from 'react-hot-toast'
import useErrorHandler from '@/components/helpers/ErrorHandling'
import { Toast } from '@/components/Toast/toast'
import { Edit, Filter, MoreVertical, Plus, Printer, RotateCcw, Trash } from 'lucide-react'
import EditIssuedCertificate from '../pages/Edit'
import DateRangeFilter, {
  DateRangeFilterRef,
} from '@/components/DateFilter/FilterComponent'
import {
  useFilterIssuedCertificateByDate,
  useRemoveIssuedCertificate,
} from '../hooks'
import { AppCombobox } from '@/components/Input/ComboBox'
import { usePermissions } from '@/context/auth/PermissionContext'
import useMenuPermissionData from '@/app/SuperAdmin/navigation/hooks/useMenuPermissionData'
import AddIssuedCertificate from '../pages/Add'
import DeleteComponents from '@/components/DeleteComponent/DeleteComponents'
import { useGetAllTemplate } from '../../CertificateTemplate/hooks'
import { useGetAllStudents } from '@/app/enduser/(StudentManagement)/Student/hooks'
import CollegeCertificate from './CollegeCertificate'
import SchoolCertificate from './SchoolCertificate'
import BlankCertificateForm from './Blankcertificate'

interface IssuedCertificateActionMenuProps {
  certificate: IIssuedCertificate
  canEdit: boolean
  canDelete: boolean
  onEdit: (certificate: IIssuedCertificate) => void
  onDelete: (certificate: IIssuedCertificate) => void
  onPrint: (certificate: IIssuedCertificate) => void
}

const IssuedCertificateActionMenu = ({
  certificate,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
  onPrint,
}: IssuedCertificateActionMenuProps) => {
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
        aria-label="Issued certificate actions"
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
              disabled={!certificate.id}
              onClick={() => runAction(() => onEdit(certificate))}
              className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-gray-100 disabled:opacity-50 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              <Edit size={14} /> Edit
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              role="menuitem"
              disabled={!certificate.id}
              onClick={() => runAction(() => onDelete(certificate))}
              className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-red-600 transition-colors hover:bg-gray-100 disabled:opacity-50 dark:text-red-400 dark:hover:bg-gray-700"
            >
              <Trash size={14} /> Delete
            </button>
          )}
          <button
            type="button"
            role="menuitem"
            onClick={() => runAction(() => onPrint(certificate))}
            className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700"
          >
            <Printer size={14} /> Print certificate
          </button>
        </div>
      )}
    </div>
  )
}

type Props = {
  onDataFromChild?: (startDate: string | null, endDate: string | null) => void
}
const AllIssuedCertificateForm = ({ onDataFromChild }: Props) => {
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
  const [showIssuedCertificate, setShowIssuedCertificate] = useState(false)
  const [addModal, setAddModal] = useState(false)
  const { menuStatus } = usePermissions()
  const { canEdit, canDelete, canAdd } = useMenuPermissionData(menuStatus)
  const [selectedId, setSelectedId] = useState<string>('')
  const { data: allStudent } = useGetAllStudents()
  const query = `?pageSize=${paginationParams.pageSize}&pageIndex=${paginationParams.pageIndex}&IsPagination=${paginationParams.isPagination}`
  const [params, setParams] = useState('')
  const handleSubmit = useForm<SearchParam>({
    defaultValues: {},
  })
  const form = useForm<IFilterIssuedCertificateByDate>({
    defaultValues: {
      templateId: '',
      startDate: '',
      endDate: '',
    },
  })
  const fullQuery = query + (params || '')

  const {
    data: filteredIssuedCertificate,
    refetch,
    isLoading,
  } = useFilterIssuedCertificateByDate(fullQuery)
  const { data: allTemplate } = useGetAllTemplate()
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [showStudentPrint, setShowStudentPrint] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState<string | null>('')
  const [selectedExamId, setSelectedExamId] = useState<string | undefined>('')
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(
    null
  )
  const [templateId, setTemplateId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] =
    useState<IIssuedCertificate | null>(null)
  useEffect(() => {
    if (onDataFromChild) onDataFromChild(start, end)
  }, [start, end, onDataFromChild])
  useEffect(() => {
    refetch()
  }, [paginationParams, refetch])
  const { handleError, clearError } = useErrorHandler()
  const [openFilter, setOpenFilter] = useState(false)
  const BLANK_TEMPLATE_ID = '35dfb35d-367e-4783-b1b0-45557c2ed7a9'
  const SCHOOL_TEMPLATE_ID = 'abcbbdbc-2155-40fa-bd8f-a37c93bf6b59'

  const onSubmit: SubmitHandler<IFilterIssuedCertificateByDate> = async (
    formData
  ) => {
    clearError()
    try {
      const queryParams = [
        formData.templateId
          ? `templateId=${encodeURIComponent(formData.templateId)}`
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
      setStart(formData.startDate)
      setEnd(formData.endDate)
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
  const deleteIssuedCertificate = useRemoveIssuedCertificate()
  const handleDelete = async (id: string) => {
    try {
      await deleteIssuedCertificate.mutateAsync(id)
      toast.success('Issued certificate deleted successfully!')
      refetch()
    } catch {
      toast.error('Error deleting issued certificate.')
    }
  }

  const onClearClick = () => {
    refetch()
    setParams('')
    setSelectedTemplateId('')
    formRef.current?.handleClear()
    setStart('')
    form.reset()
    if (onDataFromChild) onDataFromChild(null, null)
    setEnd('')
  }
  return (
    <>
      <Toaster position="top-right" />
      <div className="">
        <div className="md:px-4  px-4 ">
          <div className="overflow-x-auto bg-white dark:bg-[#353535] border border-gray-200 rounded-xl">
            <div className="flex w-full justify-between p-3 px-4 pt-4 items-center ">
              <h1 className=" text-xl font-semibold ">All IssuedCertificate</h1>
              <div className="flex items-center space-x-3">
                <ButtonElement
                  type="button"
                  text="Filter"
                  icon={<Filter size={14} />}
                  onClick={() => setOpenFilter(!openFilter)}
                  className="!bg-emerald-600 hover:!bg-emerald-700"
                />
                {canAdd && (
                  <ButtonElement
                    icon={<Plus size={24} />}
                    type="button"
                    text="Add New IssuedCertificate"
                    onClick={() => setAddModal(true)}
                    className="!text-md !font-bold"
                  />
                )}
                <DeleteComponents
                  visible={Boolean(deleteTarget)}
                  id={deleteTarget?.id ?? ''}
                  title="Delete Issued Certificate"
                  description="Are you sure you want to delete this Issued Certificate?"
                  onClose={() => setDeleteTarget(null)}
                  onConfirm={handleDelete}
                />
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
                      value={selectedTemplateId}
                      dropDownWidth="w-full"
                      dropdownPositionClass="absolute"
                      label="Template"
                      name="templateId"
                      form={form}
                      options={allTemplate?.Items}
                      selected={
                        allTemplate?.Items?.find(
                          (g) => g.id === selectedTemplateId
                        ) || null
                      }
                      onSelect={(group) => {
                        if (group) {
                          setSelectedTemplateId(group.id || null)
                        } else {
                          setSelectedTemplateId(null)
                        }
                      }}
                      getLabel={(g) => g?.templateName ?? ''}
                      getValue={(g) => g?.id ?? ''}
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
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-gray-50 dark:text-white text-gray-700 dark:bg-[#80878c] uppercase text-sm font-semibold border-b border-gray-200">
                    <th className="px-4 py-3 text-left w-[60px]">S.N</th>
                    <th className="px-4 py-3 text-left">Student Name</th>
                    <th className="px-4 py-3 text-left">Template Name</th>
                    <th className="px-4 py-3 text-left">Certificate Number</th>
                    <th className="px-4 py-3 text-left">Program</th>
                    <th className="px-4 py-3 text-left">Issued Date</th>
                    <th className="px-4 py-3 text-center w-[180px]">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr>
                      <td colSpan={7} className="p-4 text-center text-gray-500">
                        Loading IssuedCertificate...
                      </td>
                    </tr>
                  ) : filteredIssuedCertificate?.Items &&
                    filteredIssuedCertificate?.Items.length > 0 ? (
                    filteredIssuedCertificate?.Items.map(
                      (
                        IssuedCertificate: IIssuedCertificate,
                        index: number
                      ) => (
                        <tr
                          key={index}
                          className="hover:bg-gray-50 dark:hover:bg-gray-600  transition-colors border-b border-gray-100 dark:text-gray-100 text-gray-700"
                        >
                          <td className="py-3 px-4">{index + 1}</td>
                          <td className="py-3 px-4">
                            {
                              allStudent?.Items.find(
                                (i) => i.id === IssuedCertificate.studentId
                              )?.firstName
                            }
                          </td>
                          <td className="py-3 px-4">
                            {
                              allTemplate?.Items.find(
                                (i) => i.id === IssuedCertificate.templateId
                              )?.templateName
                            }
                          </td>
                          <td className="py-3 px-4">
                            {IssuedCertificate.certificateNumber}
                          </td>
                          <td className="py-3 px-4">
                            {IssuedCertificate.program}
                          </td>
                          <td className="py-3 px-4">{`${IssuedCertificate.issuedDate}`}</td>
                          <td className="py-3 px-4">
                            <IssuedCertificateActionMenu
                              certificate={IssuedCertificate}
                              canEdit={canEdit}
                              canDelete={canDelete}
                              onEdit={(selectedCertificate) => {
                                setSelectedId(selectedCertificate.id ?? '')
                                setShowIssuedCertificate(true)
                              }}
                              onDelete={setDeleteTarget}
                              onPrint={(selectedCertificate) => {
                                setShowStudentPrint(true)
                                setTemplateId(selectedCertificate.templateId)
                                setSelectedExamId(selectedCertificate.examId)
                                setSelectedStudent(selectedCertificate.studentId)
                              }}
                            />
                          </td>
                        </tr>
                      )
                    )
                  ) : (
                    <tr>
                      <td
                        colSpan={7}
                        className="p-4 text-center text-gray-500 italic"
                      >
                        No IssuedCertificate found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            {showStudentPrint &&
              templateId &&
              (templateId === BLANK_TEMPLATE_ID ? (
                <BlankCertificateForm
                  onClose={() => setShowStudentPrint(false)}
                  studentId={selectedStudent ?? ''}
                  examId={selectedExamId ?? ''}
                />
              ) : templateId === SCHOOL_TEMPLATE_ID ? (
                <SchoolCertificate
                  studentId={selectedStudent ?? ''}
                  examId={selectedExamId ?? ''}
                  onClose={() => setShowStudentPrint(false)}
                />
              ) : (
                <CollegeCertificate
                  studentId={selectedStudent ?? ''}
                  examId={selectedExamId ?? ''}
                  onClose={() => setShowStudentPrint(false)}
                />
              ))}

            {showIssuedCertificate && selectedId && (
              <EditIssuedCertificate
                IssuedCertificateId={selectedId}
                visible={showIssuedCertificate}
                onClose={() => setShowIssuedCertificate(false)}
              />
            )}
            <AddIssuedCertificate
              visible={addModal}
              onClose={() => setAddModal(false)}
            />
          </div>
        </div>
        {filteredIssuedCertificate?.Items &&
          filteredIssuedCertificate?.Items.length > 0 && (
            <div className="mt-4">
              <Pagination
                form={handleSubmit}
                pagination={{
                  currentPage: Array.isArray(filteredIssuedCertificate)
                    ? 1
                    : (filteredIssuedCertificate?.PageIndex ?? 1),
                  firstPage: Array.isArray(filteredIssuedCertificate)
                    ? 1
                    : (filteredIssuedCertificate?.FirstPage ?? 1),
                  lastPage: Array.isArray(filteredIssuedCertificate)
                    ? 1
                    : (filteredIssuedCertificate?.LastPage ?? 1),
                  nextPage: Array.isArray(filteredIssuedCertificate)
                    ? 1
                    : (filteredIssuedCertificate?.NextPage ?? 1),
                  previousPage: Array.isArray(filteredIssuedCertificate)
                    ? 1
                    : (filteredIssuedCertificate?.PreviousPage ?? 1),
                }}
                handleSearch={handleSearch}
              />
            </div>
          )}
      </div>
    </>
  )
}

export default AllIssuedCertificateForm
