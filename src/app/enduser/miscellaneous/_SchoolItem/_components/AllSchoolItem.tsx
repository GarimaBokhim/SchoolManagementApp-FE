"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { IFilterSchoolItem, ISchoolItem } from "../types/ISchoolItem";
import { SubmitHandler, useForm } from "react-hook-form";
import Pagination from "@/components/Pagination";
import React from "react";
import { ButtonElement } from "@/components/Buttons/ButtonElement";
import toast, { Toaster } from "react-hot-toast";
import useErrorHandler from "@/components/helpers/ErrorHandling";
import { Toast } from "@/components/Toast/toast";
import { Edit, Filter, MoreVertical, Plus, RotateCcw, Trash } from "lucide-react";
import DateRangeFilter, {
  DateRangeFilterRef,
} from "@/components/DateFilter/FilterComponent";
import {
  useFilterSchoolItemByDate,
  useGetAllSchoolItems,
  useRemoveSchoolItem,
} from "../hooks";
import { AppCombobox } from "@/components/Input/ComboBox";
import { usePermissions } from "@/context/auth/PermissionContext";
import useMenuPermissionData from "@/app/SuperAdmin/navigation/hooks/useMenuPermissionData";
import AddSchoolItem from "../pages/Add";
import EditSchoolItem from "../pages/Edit";
import DeleteComponents from "@/components/DeleteComponent/DeleteComponents";
import { useGetAllContributors } from "../../_Contributor/hooks";

interface SchoolItemActionMenuProps {
  schoolItem: ISchoolItem;
  canEdit: boolean;
  canDelete: boolean;
  onEdit: (schoolItem: ISchoolItem) => void;
  onDelete: (schoolItem: ISchoolItem) => void;
}

const SchoolItemActionMenu = ({
  schoolItem,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
}: SchoolItemActionMenuProps) => {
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
        aria-label={`Actions for ${schoolItem.name}`}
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
              disabled={!schoolItem.id}
              onClick={() => runAction(() => onEdit(schoolItem))}
              className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-gray-100 disabled:opacity-50 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              <Edit size={14} /> Edit
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              role="menuitem"
              disabled={!schoolItem.id}
              onClick={() => runAction(() => onDelete(schoolItem))}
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

const AllSchoolItemForm = () => {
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
  const { data: allContributor } = useGetAllContributors();
  const [addModal, setAddModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [selectedId, setSelectedId] = useState<string>("");
  const { menuStatus } = usePermissions();
  const { canAdd, canEdit, canDelete } = useMenuPermissionData(menuStatus);
  const query = `?pageSize=${paginationParams.pageSize}&pageIndex=${paginationParams.pageIndex}&IsPagination=${paginationParams.isPagination}`;
  const [params, setParams] = useState("");
  const { data: allSchoolItem } = useGetAllSchoolItems();
  const [selectedSchoolItemName, setSelectedSchoolItemName] = useState<
    string | null
  >("");
  const itemStatus = [
    { id: 1, name: "Available" },
    { id: 2, name: "Damaged" },
    { id: 3, name: "Replaced" },
    { id: 4, name: "Lost" },
    { id: 5, name: "Disposed" },
  ];
  const itemCondition = [
    { id: 1, name: "New" },
    { id: 2, name: "Good" },
    { id: 3, name: "Fair" },
    { id: 4, name: "Poor" },
  ];
  const unitType = [
    { id: 1, name: "टुक्रा / Piece" },
    { id: 2, name: "सेट / Set" },
    { id: 3, name: "बाकस / Box" },
    { id: 4, name: "प्याकेट / Packet" },
    { id: 5, name: "बन्डल / Bundle" },
    { id: 6, name: "दर्जनौं / Dozen" },
    { id: 7, name: "किलोग्राम / Kg" },
    { id: 8, name: "ग्राम / G" },
    { id: 9, name: "मिलिग्राम / MG" },
    { id: 10, name: "टोन / Ton" },
    { id: 11, name: "क्विन्टल / Quintal" },
    { id: 12, name: "लिटर[ / Litre" },
    { id: 13, name: "मिलिलिटर / Ml" },
    { id: 14, name: "क्यान / Can" },
    { id: 15, name: "बोतल / Bottle" },
    { id: 16, name: "जार / Jar" },
    { id: 17, name: "ड्रम / Drum" },
  ];
  const fullQuery = query + (params || "");

  const {
    data: filteredSchoolItem,
    refetch,
    isLoading,
  } = useFilterSchoolItemByDate(fullQuery);
  useEffect(() => {
    refetch();
  }, [paginationParams, refetch]);
  const form = useForm<IFilterSchoolItem>({
    defaultValues: {
      name: "",
      startDate: "",
      endDate: "",
    },
  });

  const { handleError, clearError } = useErrorHandler();
  const [openFilter, setOpenFilter] = useState(false);
  const onSubmit: SubmitHandler<IFilterSchoolItem> = async (formData) => {
    clearError();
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
  const deleteSchoolItem = useRemoveSchoolItem();
  const [deleteTarget, setDeleteTarget] = useState<ISchoolItem | null>(null);
  const handleDelete = async (id: string) => {
    try {
      await deleteSchoolItem.mutateAsync(id);
      toast.success("School Item deleted successfully!");
      refetch();
    } catch {
      toast.error("Error deleting School Item.");
    }
  };

  const onClearClick = () => {
    refetch();
    setParams("");
    formRef.current?.handleClear();
    setSelectedSchoolItemName("");
    form.reset();
  };
  return (
    <>
      <Toaster position="top-right" />
      <div className="p-4 sm:p-6">
        <div className="bg-white dark:bg-[#353535] border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <div className="flex w-full justify-between p-3 px-4 pt-4 items-center ">
            <h1 className=" text-xl font-semibold ">All SchoolItems</h1>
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
                onSubmit={form.handleSubmit(onSubmit)}
                className="flex flex-col lg:flex-row lg:flex-wrap gap-4"
              >
                <DateRangeFilter
                  ref={formRef}
                  form={form}
                  onSubmit={onSubmit}
                  setParams={setParams}
                />
                <div className="flex-1 min-w-[240px]">
                  <AppCombobox
                    value={selectedSchoolItemName}
                    dropDownWidth="w-full"
                    dropdownPositionClass="absolute"
                    label="School Item"
                    name="name"
                    form={form}
                    options={allSchoolItem?.Items}
                    selected={
                      allSchoolItem?.Items?.find(
                        (g) => g.name === selectedSchoolItemName
                      ) || null
                    }
                    onSelect={(group) => {
                      setSelectedSchoolItemName(group ? group.name : null);
                    }}
                    getLabel={(g) => g?.name ?? ""}
                    getValue={(g) => g?.name ?? ""}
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
                  <th className="px-4 py-3 text-center">S.N</th>
                  <th className="px-4 py-3 text-center">Received Date</th>
                  <th className="px-4 py-3 text-center">Name of Item</th>
                  <th className="px-4 py-3 text-center">Contributor</th>
                  <th className="px-4 py-3 text-center">Estimated Value</th>
                  {/* <th className="px-4 py-3 text-center">Item Status</th> */}
                  <th className="px-4 py-3 text-center">Item Condition</th>
                  <th className="px-4 py-3 text-center">Item Quantity</th>
                  <th className="px-4 py-3 text-center">Unit Type</th>
                  <th className="px-4 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="p-4 text-center text-gray-500 dark:text-gray-300"
                    >
                      Loading SchoolItems...
                    </td>
                  </tr>
                ) : filteredSchoolItem?.Items?.length ? (
                  filteredSchoolItem.Items.map(
                    (SchoolItem: ISchoolItem, index: number) => (
                      <tr
                        key={index}
                        className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors border-b border-gray-100 dark:border-gray-600 text-gray-700 dark:text-gray-100"
                      >
                        <td className="py-3 px-4">{index + 1}</td>
                        {new Date(SchoolItem.receivedDate).toISOString().split("T")[0]}
                        <td className="py-3 px-4">{SchoolItem.name}</td>
                        <td className="py-3 px-4">
                          {
                            allContributor?.Items.find(
                              (i) => i.id === SchoolItem.contributorId
                            )?.name
                          }
                        </td>
                        <td className="py-3 px-4 hidden md:table-cell">
                          {SchoolItem.estimatedValue}
                        </td>
                        {/* <td className="py-3 px-4">
                          {
                            itemStatus.find(
                              (i) => i.id === SchoolItem.itemStatus
                            )?.name
                          }
                        </td> */}
                        <td className="py-3 px-4">
                          {
                            itemCondition.find(
                              (i) => i.id === SchoolItem.itemCondition
                            )?.name
                          }
                        </td>
                        <td className="py-3 px-4 hidden lg:table-cell">
                          {SchoolItem.quantity}
                        </td>
                        <td className="py-3 px-4">
                          {
                            unitType.find((i) => i.id === SchoolItem.unitType)
                              ?.name
                          }
                        </td>
                        <td className="py-3 px-4 text-center">
                          <SchoolItemActionMenu
                            schoolItem={SchoolItem}
                            canEdit={canEdit}
                            canDelete={canDelete}
                            onEdit={(selectedSchoolItem) => {
                              setSelectedId(selectedSchoolItem.id ?? "");
                              setEditModal(true);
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
                      colSpan={9}
                      className="p-4 text-center text-gray-500 italic"
                    >
                      No SchoolItems found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
        {filteredSchoolItem && filteredSchoolItem?.Items?.length > 0 && (
          <div className="mt-4">
            <Pagination
              form={form}
              pagination={{
                currentPage: filteredSchoolItem?.PageIndex ?? 1,
                firstPage: filteredSchoolItem?.FirstPage ?? 1,
                lastPage: filteredSchoolItem?.LastPage ?? 1,
                nextPage: filteredSchoolItem?.NextPage ?? 1,
                previousPage: filteredSchoolItem?.PreviousPage ?? 1,
              }}
              handleSearch={handleSearch}
            />
          </div>
        )}
        {editModal && selectedId && (
          <EditSchoolItem
            schoolItemId={selectedId}
            visible={editModal}
            onClose={() => {
              setEditModal(false);
              setSelectedId("");
              refetch();
            }}
          />
        )}
        <DeleteComponents
          visible={Boolean(deleteTarget)}
          id={deleteTarget?.id ?? ""}
          title="Delete School Item"
          description="Are you sure you want to delete this School Item?"
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
        />
        <AddSchoolItem visible={addModal} onClose={() => setAddModal(false)} />
      </div>
    </>
  );
};

export default AllSchoolItemForm;
