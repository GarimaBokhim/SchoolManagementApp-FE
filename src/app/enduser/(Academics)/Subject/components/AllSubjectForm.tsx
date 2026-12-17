"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ISubject, IFilterSubjectByDate } from "../types/ISubjects";
import { SubmitHandler, useForm } from "react-hook-form";
import Pagination from "@/components/Pagination";
import React from "react";
import { ButtonElement } from "@/components/Buttons/ButtonElement";
import toast, { Toaster } from "react-hot-toast";
import useErrorHandler from "@/components/helpers/ErrorHandling";
import { Toast } from "@/components/Toast/toast";
import { Edit, Filter, MoreVertical, RotateCcw, Trash } from "lucide-react";
import EditSubject from "../pages/Edit";
import DateRangeFilter, {
  DateRangeFilterRef,
} from "@/components/DateFilter/FilterComponent";
import {
  useFilterSubjectByDate,
  useGetAllSubjects,
  useDeleteSubject,
  useGetSubjectByClassId,
} from "../hooks";
import { AppCombobox } from "@/components/Input/ComboBox";
import { usePermissions } from "@/context/auth/PermissionContext";
import useMenuPermissionData from "@/app/SuperAdmin/navigation/hooks/useMenuPermissionData";
import AddSubject from "../pages/Add";
import DeleteComponents from "@/components/DeleteComponent/DeleteComponents";
import { useGetAllClass } from "../../Class/hooks";

interface SubjectActionMenuProps {
  subject: ISubject;
  canEdit: boolean;
  canDelete: boolean;
  onEdit: (subject: ISubject) => void;
  onDelete: (subject: ISubject) => void;
}

const SubjectActionMenu = ({
  subject,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
}: SubjectActionMenuProps) => {
  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({});
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const calculatePosition = useCallback(() => {
    if (!buttonRef.current) return;

    const rect = buttonRef.current.getBoundingClientRect();
    const menuHeight = 88;
    const menuWidth = 210;
    const openUpward = window.innerHeight - rect.bottom < menuHeight + 8;

    setMenuStyle({
      position: "fixed",
      right: window.innerWidth - rect.right,
      top: openUpward ? rect.top - menuHeight - 4 : rect.bottom + 4,
      width: menuWidth,
      zIndex: 9999,
    });
  }, []);

  useEffect(() => {
    if (!open) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    const updatePosition = () => calculatePosition();
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [open, calculatePosition]);

  const runAction = (action: () => void) => {
    action();
    setOpen(false);
  };

  return (
    <div className="flex justify-center">
      <button
        ref={buttonRef}
        type="button"
        aria-label={`Actions for ${subject.name}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => {
          if (!open) calculatePosition();
          setOpen((previous) => !previous);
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
              disabled={!(subject.Id || subject.id)}
              onClick={() => runAction(() => onEdit(subject))}
              className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-gray-100 disabled:opacity-50 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              <Edit size={14} /> Edit
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              role="menuitem"
              disabled={!(subject.Id || subject.id)}
              onClick={() => runAction(() => onDelete(subject))}
              className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-red-600 transition-colors hover:bg-gray-100 disabled:opacity-50 dark:text-red-400 dark:hover:bg-gray-700"
            >
              <Trash size={14} /> Delete
            </button>
          )}
        </div>
      )}
    </div>
  );
};

const AllSubjectForm = () => {
  const [paginationParams, setPaginationParams] = useState({
    pageSize: 10,
    pageIndex: 1,
    isPagination: true,
  });

  type SearchParam = {
    pageSize: number;
    pageIndex: number;
    isPagination: boolean;
  };

  const handleSearch = (params: SearchParam) => {
    params.pageSize = paginationParams.pageSize;
    setPaginationParams(params);
  };

  const [showSubjects, setShowSubjects] = useState(false);
  const [addModal, setAddModal] = useState(false);
  const { menuStatus } = usePermissions();
  const { canEdit, canDelete, canAdd } = useMenuPermissionData(menuStatus);
  const [selectedId, setSelectedId] = useState<string>("");
  const [deleteTarget, setDeleteTarget] = useState<ISubject | null>(null);

  const query = `?pageSize=${paginationParams.pageSize}&pageIndex=${paginationParams.pageIndex}&IsPagination=${paginationParams.isPagination}`;
  const [params, setParams] = useState("");
  const handleSubmit = useForm<SearchParam>({
    defaultValues: {},
  });

  const form = useForm<IFilterSubjectByDate>({
    defaultValues: {
      name: "",
      classId: "",
      startDate: "",
      endDate: "",
    },
  });

  const fullQuery = query + (params || "");

  const {
    data: filteredSubject,
    refetch,
    isLoading,
  } = useFilterSubjectByDate(fullQuery);


  const [selectedClassId, setSelectedClassId] = useState<string>("");
  const { data: subjectByClass } = useGetSubjectByClassId(selectedClassId);
  const [selectedSubjectName, setSelectedSubjectName] = useState<string | null>(null);

  const { data: allSchoolClass } = useGetAllClass();
  const [selectedSchoolClassName, setSelectedSchoolClassName] = useState<string | null>(null);


  useEffect(() => {
    refetch();
  }, [paginationParams, refetch]);

  const { handleError, clearError } = useErrorHandler();
  const [openFilter, setOpenFilter] = useState(false);

  const onSubmit: SubmitHandler<IFilterSubjectByDate> = async (formData) => {
    clearError();
    try {
      const queryParams = [
        formData.name ? `name=${encodeURIComponent(formData.name)}` : null,
        formData.classId ? `classId=${encodeURIComponent(formData.classId)}` : null,
        formData.startDate
          ? `startDate=${encodeURIComponent(formData.startDate)}`
          : null,
        formData.endDate
          ? `endDate=${encodeURIComponent(formData.endDate)}`
          : null,
      ]
        .filter(Boolean)
        .join("&");
      const fullQuery = queryParams ? `&${queryParams}` : "";
      await toast.promise(
        (async () => {
          setParams(fullQuery);
          await refetch();
        })(),
        {
          loading: "Fetching data...",
          success: "Data fetched successfully!",
        }
      );
    } catch (error) {
      const errorMsg = handleError(error);
      Toast.error(errorMsg);
      console.error("Error during form submission:", error);
    }
  };

  const refForInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    refForInput.current?.focus();
  }, []);

  const formRef = useRef<DateRangeFilterRef>(null);
  const deleteSubject = useDeleteSubject();

  const handleDelete = async (id: string) => {
    try {
      await deleteSubject.mutateAsync(id);
      toast.success("Subject deleted successfully!");
      refetch();
    } catch {
      toast.error("Error deleting subject.");
    }
  };

  const { data: allClass } = useGetAllClass();

  const onClearClick = () => {
    refetch();
    setParams("");
    formRef.current?.handleClear();
    setSelectedSubjectName("");
    form.reset();
    setSelectedSchoolClassName("");
  };

  // Handler for when edit modal closes
  const handleEditModalClose = () => {
    setShowSubjects(false);
    setSelectedId("");
    // Refresh the list after edit modal closes
    refetch();
  };

  // Handler for when add modal closes
  const handleAddModalClose = () => {
    setAddModal(false);
    // Refresh the list after add modal closes
    refetch();
  };

  return (
    <>
      <Toaster position="top-right" />
      <div className="px-2 md:px-4">
        <div className="overflow-x-auto bg-white dark:bg-[#353535] border border-gray-200 rounded-xl">
          {/* Header and Filter buttons */}
          <div className="flex flex-col md:flex-row w-full justify-between p-3 px-4 pt-4 items-start md:items-center gap-3">
            <h1 className="text-lg md:text-xl font-semibold">All Subjects</h1>
            <div className="flex flex-wrap md:flex-nowrap items-center gap-2 md:space-x-3">
              <ButtonElement
                type="button"
                text="Filter"
                icon={<Filter size={14} />}
                onClick={() => setOpenFilter(!openFilter)}
                className="!bg-emerald-600 hover:!bg-emerald-700 text-sm md:text-base"
              />
              {/* {canAdd && (
                <ButtonElement
                  icon={<Plus size={20} />}
                  type="button"
                  text="Add New Subject"
                  onClick={() => setAddModal(true)}
                  className="!text-sm md:!text-md !font-bold"
                />
              )} */}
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
                    label="Class Name"
                    name="classId"
                    form={form}
                    dropdownPositionClass="fixed"
                    value={selectedSchoolClassName}
                    options={allSchoolClass?.Items ?? []}
                    selected={
                      allSchoolClass
                        ? allSchoolClass?.Items?.find(
                          (g) => g.name === selectedSchoolClassName
                        ) ?? null
                        : null
                    }

                    onSelect={(item) => {
                      setSelectedSchoolClassName(item?.name ?? "");
                      setSelectedClassId(item?.id ?? "");

                      // Update React Hook Form
                      form.setValue("classId", item?.id ?? "");

                      // Clear previously selected subject
                      setSelectedSubjectName("");
                      form.setValue("name", "");
                    }}


                    // onSelect={(user) =>
                    //   setSelectedSchoolClassName(user?.name ?? "")
                    // }
                    getLabel={(g) => g?.name ?? ""}
                    getValue={(g) => g?.id ?? ""}
                  />
                </div>

                <div className="flex-1 min-w-[240px]">

                  <AppCombobox
                    dropDownWidth="w-[25rem]"
                    label="Subject Name"
                    name="name"
                    form={form}
                    dropdownPositionClass="fixed"
                    value={selectedSubjectName}
                    options={subjectByClass ?? []}
                    selected={
                      subjectByClass?.find(
                        x => x.subjectName === selectedSubjectName
                      ) ?? null
                    }
                    onSelect={(item) => {
                      setSelectedSubjectName(item?.subjectName ?? "");
                      form.setValue("name", item?.subjectName ?? "");
                    }}
                    getLabel={(g) => g?.subjectName ?? ""}
                    getValue={(g) => g?.subjectName ?? ""}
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
                  <th className="px-2 md:px-4 py-3 text-left">Subject Name</th>
                  <th className="px-2 md:px-4 py-3 text-left">Subject Code</th>
                  <th className="px-2 md:px-4 py-3 text-left">Credit Hours</th>
                  <th className="px-2 md:px-4 py-3 text-left">Class</th>
                  <th className="px-2 md:px-4 py-3 text-center w-[140px] md:w-[180px]">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="p-4 text-center text-gray-500">
                      Loading Subjects...
                    </td>
                  </tr>
                ) : filteredSubject?.Items?.length ? (
                  filteredSubject?.Items.map(
                    (Subject: ISubject, index: number) => (
                      <tr
                        key={index}
                        className="hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors border-b border-gray-100 dark:text-gray-100 text-gray-700"
                      >
                        <td className="py-1 px-2 md:px-4">{index + 1}</td>
                        <td className="py-1 px-2 md:px-4 break-words max-w-[120px] sm:max-w-none">
                          {Subject.name}
                        </td>
                        <td className="py-1 px-2 md:px-4">{Subject.code}</td>
                        <td className="py-1 px-2 md:px-4">
                          {Subject.creditHours}
                        </td>
                        <td className="py-1 px-2 md:px-4">
                          {
                            allClass?.Items?.find(
                              (i) => i.id === Subject.classId
                            )?.name
                          }
                        </td>
                        <td className="py-1 px-2 md:px-4">
                          <SubjectActionMenu
                            subject={Subject}
                            canEdit={canEdit}
                            canDelete={canDelete}
                            onEdit={(selectedSubject) => {
                              setSelectedId(
                                selectedSubject.Id || selectedSubject.id || ""
                              );
                              setShowSubjects(true);
                            }}
                            onDelete={setDeleteTarget}
                          />
                        </td>
                      </tr>
                    )
                  )
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="p-4 text-center text-gray-500 italic text-sm"
                    >
                      No Subjects found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Edit Modal - Rendered once at the bottom */}
          {showSubjects && selectedId && (
            <EditSubject
              SubjectId={selectedId}
              visible={showSubjects}
              onClose={handleEditModalClose} // Use the new handler
            />
          )}

          <DeleteComponents
            visible={Boolean(deleteTarget)}
            id={deleteTarget?.id || deleteTarget?.Id || ""}
            title="Delete Subject"
            description="Are you sure you want to delete this Subject?"
            onClose={() => setDeleteTarget(null)}
            onConfirm={handleDelete}
          />

          {/* Add Modal */}
          <AddSubject
            visible={addModal}
            onClose={handleAddModalClose} // Use the new handler
          />
        </div>

        {/* Pagination */}
        {filteredSubject?.Items && filteredSubject?.Items.length > 0 && (
          <div className="mt-4">
            <Pagination
              form={handleSubmit}
              pagination={{
                currentPage: Array.isArray(filteredSubject)
                  ? 1
                  : filteredSubject?.PageIndex ?? 1,
                firstPage: Array.isArray(filteredSubject)
                  ? 1
                  : filteredSubject?.FirstPage ?? 1,
                lastPage: Array.isArray(filteredSubject)
                  ? 1
                  : filteredSubject?.LastPage ?? 1,
                nextPage: Array.isArray(filteredSubject)
                  ? 1
                  : filteredSubject?.NextPage ?? 1,
                previousPage: Array.isArray(filteredSubject)
                  ? 1
                  : filteredSubject?.PreviousPage ?? 1,
              }}
              handleSearch={handleSearch}
            />
          </div>
        )}
      </div>
    </>
  );
};

export default AllSubjectForm;