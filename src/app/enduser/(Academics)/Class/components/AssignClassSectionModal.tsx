'use client'

import { useState } from 'react'
import { X } from 'lucide-react'
import { AppCombobox } from '@/components/Input/ComboBox'
import useErrorHandler from '@/components/helpers/ErrorHandling'
import { Toast } from '@/components/Toast/toast'
import { useSidebar } from '@/context/SidebarContext'
import { IClass } from '../types/IClass'
import { useAssignClassSection, useGetAllSections } from '../hooks'

type Props = {
  schoolClass: IClass
  onClose: () => void
}

const AssignClassSectionModal = ({ schoolClass, onClose }: Props) => {
  const { isOpen: isSidebarOpen } = useSidebar()
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(
    null
  )
  const {
    data: sectionsResponse,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useGetAllSections()
  const assignClassSection = useAssignClassSection()
  const { handleError, clearError } = useErrorHandler()
  const sections = sectionsResponse?.Items ?? []
  const selectedSection =
    sections.find((section) => section.id === selectedSectionId) ?? null

  const handleAssign = async () => {
    if (!schoolClass.id || !selectedSection) return

    clearError()
    try {
      await assignClassSection.mutateAsync({
        classId: schoolClass.id,
        sectionId: selectedSection.id,
      })
      Toast.success(
        `Section "${selectedSection.name}" assigned to class "${schoolClass.name}" successfully.`
      )
      onClose()
    } catch (error) {
      Toast.error(handleError(error))
    }
  }

  return (
    <div
      className="fixed inset-y-0 right-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm transition-[left] duration-300"
      style={{ left: isSidebarOpen ? '16rem' : '4rem' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="assign-section-title"
    >
      <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl dark:bg-[#27272a]">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2
              id="assign-section-title"
              className="text-xl font-semibold text-gray-800 dark:text-gray-50"
            >
              Assign Section
            </h2>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
              Choose a section to assign to {schoolClass.name}.
            </p>
          </div>
          <button
            type="button"
            aria-label="Close assign section dialog"
            onClick={onClose}
            className="rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-800 dark:hover:bg-gray-700 dark:hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        {isLoading ? (
          <p className="py-4 text-sm text-gray-600 dark:text-gray-300">
            Loading sections...
          </p>
        ) : isError ? (
          <div className="py-3">
            <p className="mb-3 text-sm text-red-600">
              Sections could not be loaded. Please try again.
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              disabled={isFetching}
              className="text-sm font-medium text-blue-600 hover:underline disabled:opacity-50"
            >
              Retry
            </button>
          </div>
        ) : sections.length === 0 ? (
          <p className="py-4 text-sm text-gray-600 dark:text-gray-300">
            No sections are available to assign.
          </p>
        ) : (
          <div className="mb-6">
            <AppCombobox
              value={selectedSectionId}
              dropDownWidth="w-full"
              dropdownPositionClass="absolute"
              label="Section"
              name="sectionId"
              required
              options={sections}
              selected={selectedSection}
              onSelect={(section) => setSelectedSectionId(section?.id ?? null)}
              getLabel={(section) => section?.name ?? ''}
              getValue={(section) => section?.id ?? ''}
            />
          </div>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => void handleAssign()}
            disabled={
              !selectedSection ||
              !schoolClass.id ||
              assignClassSection.isPending ||
              isLoading ||
              isError ||
              sections.length === 0
            }
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {assignClassSection.isPending ? 'Assigning...' : 'Assign'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default AssignClassSectionModal
