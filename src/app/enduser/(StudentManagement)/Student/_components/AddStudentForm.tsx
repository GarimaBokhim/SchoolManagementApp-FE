'use client'
import { SubmitHandler, UseFormReturn } from 'react-hook-form'
import { InputElement } from '@/components/Input/InputElement'
import { ButtonElement } from '@/components/Buttons/ButtonElement'
import { Toast } from '@/components/Toast/toast'
import { AppCombobox } from '@/components/Input/ComboBox'
import { useRef, useState } from 'react'
import { Plus, X } from 'lucide-react'
import { IStudent } from '../types/IStudents'
import { IParent } from '../../_Parent/types/IParents'
import { useAddStudent, useGetSectionsByClass } from '../hooks'
import toast from 'react-hot-toast'
import useErrorHandler from '@/components/helpers/ErrorHandling'
import { useDate } from '@/context/auth/PrimaryDateContext'
import {
  useGetAllProvince,
  useGetDistrictByProvince,
  useGetMunicipalityByDistrict,
  useGetVDCByDistrict,
} from '@/components/common/hooks'
import { useGetAllParents } from '../../_Parent/hooks'
import AddParent from '../../_Parent/pages/Add'
import { useGetAllClass } from '@/app/enduser/(Academics)/Class/hooks'
import { useFilterFeeCategoryByDate } from '@/app/enduser/schoolFee/_FeeCategory/hooks'
type Props = {
  form: UseFormReturn<IStudent>
  onClose: () => void
}
const AddStudentForm = ({ form, onClose }: Props) => {
  const addStudent = useAddStudent()
  const { handleError, clearError } = useErrorHandler()
  const { data: allProvince } = useGetAllProvince()
  const { data: allClass } = useGetAllClass()
  const { data: allFeeCategories } = useFilterFeeCategoryByDate(
    '?startDate=2080-01-01&endDate=2090-01-01&IsPagination=false'
  )
  const [selectedFeeCategoryId, setSelectedFeeCategoryId] = useState<
    string | null
  >(null)
  const [selectedClassId, setSelectedClassId] = useState<string | null>('')
  const [selectedClassSectionId, setSelectedClassSectionId] = useState<
    string | null
  >(null)
  const {
    data: classSections,
    isLoading: isLoadingClassSections,
    isError: classSectionsError,
  } = useGetSectionsByClass(selectedClassId)
  const sectionOptions = classSections?.Items ?? []
  const [genderStatus, setGenderStatus] = useState<number | null>(null)
  const [selectedProvinceId, setSelectedProvinceId] = useState<number | undefined>(0)
  const [selectedDistrictId, setSelectedDistrictId] = useState<number | undefined>(0)
  const [selectedVdcId, setSelectedVdcId] = useState<number | undefined>(0)
  const [selectedMunicipalityId, setSelectedMunicipalityId] = useState<number | undefined>(0)
  const { data: filteredDistrict } = useGetDistrictByProvince(selectedProvinceId)
  const { data: filteredVdc } = useGetVDCByDistrict(selectedDistrictId)
  const { data: filteredMunicipality } = useGetMunicipalityByDistrict(selectedDistrictId)



  const handleClose = () => {
    form.reset()
  }
  const { isPrimaryBS } = useDate()
  const onSubmit: SubmitHandler<IStudent> = async (data) => {
    clearError()

    try {
      const formData = new FormData()
      formData.append('firstName', data.firstName)
      formData.append('feeCategoryId', data.feeCategoryId ?? '')
      formData.append('middleName', data.middleName ?? '')
      formData.append('lastName', data.lastName)
      formData.append('registrationNumber', data.registrationNumber ?? '')
      formData.append(
        'genderStatus',
        String(genderStatus ?? data.genderStatus ?? 0)
      )
      formData.append('studentStatus', String(data.studentStatus ?? 0))
      formData.append(
        'dateOfBirth',
        data.dateOfBirth ? new Date(data.dateOfBirth).toISOString() : ''
      )
      formData.append('email', data.email ?? '')
      formData.append('phoneNumber', data.phoneNumber ?? '')
      formData.append('address', data.address ?? '')
      formData.append(
        'enrollmentDate',
        data.enrollmentDate ? new Date(data.enrollmentDate).toISOString() : ''
      )
      formData.append('parentId', data.parentId ?? '')
      formData.append('classId', data.classId ?? '')
      if (data.classSectionId) {
        formData.append('classSectionId', data.classSectionId)
      }
      formData.append('provinceId', String(data.provinceId ?? 0))
      formData.append('districtId', String(data.districtId ?? 0))
      formData.append('municipalityId', String(data.municipalityId ?? 0))
      formData.append('vdcId', String(data.vdcid ?? 0)) // API uses vdcId
      formData.append('wardNumber', String(data.wardNumber ?? 0))
      if (data.studentImg instanceof File) {
        formData.append('studentImg', data.studentImg)
      }

      await toast.promise(addStudent.mutateAsync(formData), {
        loading: 'Adding Student...',
        success: 'Successfully added Student',
      })

      handleClose()
      onClose()
    } catch (error) {
      const errorMsg = handleError(error)
      Toast.error(errorMsg)
    }
  }

  const fileInputRef = useRef<HTMLInputElement>(null)
  const [studentImgPath, setStudentImgPath] = useState<string>('')
  const handleImageClick = () => fileInputRef.current?.click()
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    console.log(file)
    if (file) {
      setStudentImgPath(URL.createObjectURL(file))
      form.setValue('studentImg', file)
    }
  }

  const [selectedParenId, setSelectedParenId] = useState<string | null>(null)
  const [showAddParentModal, setShowAddParentModal] = useState(false)
  const [newlyAddedParent, setNewlyAddedParent] = useState<IParent | null>(null)
  const { data: allParents } = useGetAllParents('?IsPagination=false')
  const parentOptions = allParents?.Items ?? []
  const displayedParentOptions =
    newlyAddedParent?.id &&
      !parentOptions.some((parent) => parent.id === newlyAddedParent.id)
      ? [...parentOptions, newlyAddedParent]
      : parentOptions
  return (
    <div className=" inset-0 flex items-center justify-center  w-full h-full">
      <div className="w-full  h-[100%] bg-[#ffffff] dark:bg-[#27272a] p-4 overflow-auto relative dark:text-white ">
        <fieldset className="space-y-8 bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-50">
              Add Student
            </h1>
            <button
              type="button"
              onClick={onClose}
              className="text-red-400 text-3xl hover:text-red-500 transition-transform transform hover:scale-110"
            >
              <X strokeWidth={3} />
            </button>
          </div>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-10">
            <section className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-100 border-b pb-2">
                Personal Details
              </h2>
              <div className="flex">
                <div className="flex flex-col items-center w-[20%]">
                  <div
                    onClick={handleImageClick}
                    className="w-28 h-28 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden flex items-center justify-center cursor-pointer hover:ring-4 hover:ring-teal-500 transition-all"
                  >
                    {studentImgPath ? (
                      <img
                        src={studentImgPath}
                        alt="Profile"
                        className="object-cover w-full h-full"
                      />
                    ) : (
                      <span className="text-gray-400 text-sm">
                        Click to add
                      </span>
                    )}
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    name="imageUrl"
                    ref={fileInputRef}
                    className="hidden"
                    onChange={handleFileChange}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-[80%]">
                  <InputElement
                    label="First Name"
                    form={form}
                    name="firstName"
                    placeholder="Enter First Name"
                    required
                  />
                  <InputElement
                    label="Middle Name"
                    form={form}
                    name="middleName"
                    placeholder="Enter Middle Name"
                  />
                  <InputElement
                    label="Last Name"
                    form={form}
                    name="lastName"
                    placeholder="Enter Last Name"
                  />
                  <InputElement
                    label="Date of Birth"
                    form={form}
                    name="dateOfBirth"
                    inputType="date"
                  />
                  <AppCombobox
                    label="Gender"
                    dropdownPositionClass="absolute"
                    name="genderStatus"
                    form={form}
                    value={genderStatus}
                    options={[
                      { id: 1, name: 'Male' },
                      { id: 2, name: 'Female' },
                      { id: 3, name: 'Other' },
                    ]}
                    dropDownWidth="w-full"
                    selected={
                      [
                        { id: 1, name: 'Male' },
                        { id: 2, name: 'Female' },
                        { id: 3, name: 'Other' },
                      ].find((g) => g.id === genderStatus) || null
                    }
                    onSelect={(option) => {
                      setGenderStatus(option?.id ?? null)
                      form.setValue('genderStatus', option?.id ?? 0)
                    }}
                    getLabel={(o) => o?.name || ''}
                    getValue={(o) => o?.id ?? ''}
                  />
                  <div className="relative">
                    <AppCombobox
                      value={selectedParenId}
                      dropDownWidth="w-full"
                      dropdownPositionClass="absolute"
                      label="Parent Name"
                      name="parentId"
                      form={form}
                      required
                      options={displayedParentOptions}
                      selected={
                        displayedParentOptions.find(
                          (parent) => parent.id === selectedParenId
                        ) || null
                      }
                      onSelect={(parent) =>
                        setSelectedParenId(parent?.id ?? null)
                      }
                      getLabel={(parent) => parent?.fullName ?? ''}
                      getValue={(parent) => parent?.id ?? ''}
                    />
                    <button
                      type="button"
                      aria-label="Add parent"
                      title="Add parent"
                      onClick={() => setShowAddParentModal(true)}
                      className="absolute right-0 -top-5 z-10 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-blue-600 text-white shadow-md hover:bg-blue-700"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </section>
            <section className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-100 border-b pb-2">
                Address Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <InputElement
                  label="Address"
                  form={form}
                  name="address"
                  placeholder="Enter Address"
                />
                <AppCombobox
                  value={selectedProvinceId}
                  dropDownWidth="w-full"
                  dropdownPositionClass="absolute"
                  label="Province"
                  name="provinceId"
                  form={form}
                  required
                  options={allProvince?.Items}
                  selected={
                    allProvince?.Items?.find(
                      (g) => g.Id === selectedProvinceId
                    ) || null
                  }
                  onSelect={(group) => setSelectedProvinceId(group?.Id ?? 0)}
                  getLabel={(g) => g?.provinceNameInEnglish ?? ''}
                  getValue={(g) => g?.Id ?? ''}
                />
                <AppCombobox
                  value={selectedDistrictId}
                  dropDownWidth="w-full"
                  dropdownPositionClass="absolute"
                  label="District"
                  name="districtId"
                  form={form}
                  required
                  options={filteredDistrict}
                  selected={
                    filteredDistrict?.find(
                      (g) => g.Id === selectedDistrictId
                    ) || null
                  }
                  onSelect={(group) => setSelectedDistrictId(group?.Id ?? 0)}
                  getLabel={(g) => g?.districtNameInEnglish ?? ''}
                  getValue={(g) => g?.Id ?? ''}
                />
                <AppCombobox
                  value={selectedMunicipalityId}
                  dropDownWidth="w-full"
                  dropdownPositionClass="absolute"
                  disabled={selectedVdcId !== 0 && selectedVdcId !== undefined}
                  label="Municipality"
                  name="municipalityId"
                  form={form}
                  options={filteredMunicipality}
                  selected={
                    filteredMunicipality?.find(
                      (g) => g.Id === selectedMunicipalityId
                    ) || null
                  }
                  onSelect={(group) =>
                    setSelectedMunicipalityId(group?.Id ?? 0)
                  }
                  getLabel={(g) => g?.MunicipalityNameinEnglish ?? ''}
                  getValue={(g) => g?.Id ?? ''}
                />

                <AppCombobox
                  value={selectedVdcId}
                  dropDownWidth="w-full"
                  dropdownPositionClass="absolute"
                  label="VDC"
                  disabled={
                    selectedMunicipalityId !== 0 &&
                    selectedMunicipalityId !== undefined
                  }
                  name="vdcid"
                  form={form}
                  options={filteredVdc}
                  selected={
                    filteredVdc?.find((g) => g.Id === selectedVdcId) || null
                  }
                  onSelect={(group) => setSelectedVdcId(group?.Id ?? 0)}
                  getLabel={(g) => g?.VdcNameInNepali ?? ''}
                  getValue={(g) => g?.Id ?? ''}
                />
                <InputElement
                  label="Ward Number"
                  form={form}
                  name="wardNumber"
                  inputType="number"
                  placeholder="Enter Ward Number"
                />
              </div>
            </section>

            <section className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-100 border-b pb-2">
                Educational Details
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <InputElement
                  label="Registration Number"
                  form={form}
                  name="registrationNumber"
                  placeholder="Enter Registration Number"
                />
                <InputElement
                  label="Email"
                  form={form}
                  name="email"
                  type="email"
                  placeholder="Enter Email"
                />
                <InputElement
                  label="Phone Number"
                  form={form}
                  name="phoneNumber"
                  placeholder="Enter Phone Number"
                />
                <InputElement
                  label="Enrollment Date"
                  form={form}
                  name="enrollmentDate"
                  inputType="date"
                  isExpiryDate={true}
                />
                <AppCombobox
                  required
                  value={selectedClassId}
                  dropDownWidth="w-full"
                  dropdownPositionClass="absolute"
                  label="Class"
                  name="classId"
                  form={form}
                  options={allClass?.Items}
                  selected={
                    allClass?.Items?.find((g) => g.id === selectedClassId) ||
                    null
                  }
                  onSelect={(group) => {
                    const classId = group?.id ?? null
                    setSelectedClassId(classId)
                    form.setValue('classId', classId ?? '')
                    setSelectedClassSectionId(null)
                    form.setValue('classSectionId', null, {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }}
                  getLabel={(g) => g?.name ?? ''}
                  getValue={(g) => g?.id ?? ''}
                />
                {isLoadingClassSections && (
                  <p className="text-sm text-gray-500">Loading sections...</p>
                )}
                {classSectionsError && (
                  <p className="text-sm text-red-500">
                    Unable to load sections for this class.
                  </p>
                )}
                {sectionOptions.length > 0 && (
                  <AppCombobox
                    value={selectedClassSectionId}
                    dropDownWidth="w-full"
                    dropdownPositionClass="absolute"
                    label="Section"
                    name="classSectionId"
                    form={form}
                    options={sectionOptions}
                    selected={
                      sectionOptions.find(
                        (section) => section.id === selectedClassSectionId
                      ) ?? null
                    }
                    onSelect={(section) => {
                      const sectionId = section?.id ?? null
                      setSelectedClassSectionId(sectionId)
                      form.setValue('classSectionId', sectionId, {
                        shouldDirty: true,
                        shouldValidate: true,
                      })
                    }}
                    getLabel={(section) => section?.classSectionName ?? ''}
                    getValue={(section) => section?.id ?? ''}
                  />
                )}
                <AppCombobox
                  value={selectedFeeCategoryId}
                  dropDownWidth="w-full"
                  dropdownPositionClass="absolute"
                  label="Fee Category"
                  name="feeCategoryId"
                  form={form}
                  options={allFeeCategories?.Items}
                  selected={
                    allFeeCategories?.Items?.find(
                      (g) => g.id === selectedFeeCategoryId
                    ) || null
                  }
                  onSelect={(group) => {
                    setSelectedFeeCategoryId(group?.id ?? null)
                    form.setValue('feeCategoryId', group?.id ?? '')
                  }}
                  getLabel={(g) => g?.name ?? ''}
                  getValue={(g) => g?.id ?? ''}
                />
              </div>
            </section>

            <div className="flex justify-center mt-8">
              <ButtonElement
                type="button"
                text="Submit"
                onClick={() =>
                  form.handleSubmit(onSubmit, (errors) => {
                    console.error('Form validation errors:', errors)
                    Toast.error('Please fill in all required fields.')
                  })()
                }
                className="bg-teal-500 hover:bg-teal-600 text-white px-6 py-2 rounded-lg shadow-md transition-all"
              />
            </div>
          </form>
        </fieldset>
      </div>
      <AddParent
        visible={showAddParentModal}
        onClose={() => setShowAddParentModal(false)}
        onSuccess={(parent) => {
          setNewlyAddedParent(parent)
          if (!parent.id) {
            toast.error('Parent was added, but the server did not return its ID.')
            return
          }

          setSelectedParenId(parent.id)
          form.setValue('parentId', parent.id, {
            shouldDirty: true,
            shouldValidate: true,
          })
        }}
      />
      ]
    </div>
  )
}

export default AddStudentForm
