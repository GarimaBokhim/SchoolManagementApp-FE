"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { IFilterLedgerGroupByDate, ILedgerGroup } from "../types/ILedgerGroup";
import { SubmitHandler, useForm } from "react-hook-form";
import Pagination from "@/components/Pagination";
import React from "react";
import { ButtonElement } from "@/components/Buttons/ButtonElement";
import toast from "react-hot-toast";
import useErrorHandler from "@/components/helpers/ErrorHandling";
import { Toast } from "@/components/Toast/toast";
import { Edit, Filter, MoreVertical, Plus, RotateCcw, Trash } from "lucide-react";
import DateRangeFilter, {
  DateRangeFilterRef,
} from "@/components/DateFilter/FilterComponent";
import AddLedger from "../pages/Add";
import useMenuPermissionData from "@/app/SuperAdmin/navigation/hooks/useMenuPermissionData";
import { usePermissions } from "@/context/auth/PermissionContext";
import DeleteComponents from "@/components/DeleteComponent/DeleteComponents";
import { useFilterLedgerGroupByDate, useRemoveLedgerGroup } from "../hooks";
import EditSubLedgerGroup from "../pages/Edit";
import { useGetAllMaster } from "../../_Master/hooks";

interface LedgerGroupActionMenuProps {
  ledgerGroup: ILedgerGroup;
  canEdit: boolean;
  canDelete: boolean;
  onEdit: (ledgerGroup: ILedgerGroup) => void;
  onDelete: (ledgerGroup: ILedgerGroup) => void;
}

const LedgerGroupActionMenu = ({
  ledgerGroup,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
}: LedgerGroupActionMenuProps) => {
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
        aria-label={`Actions for ${ledgerGroup.name}`}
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
              disabled={!ledgerGroup.id}
              onClick={() => runAction(() => onEdit(ledgerGroup))}
              className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-gray-100 disabled:opacity-50 dark:text-gray-200 dark:hover:bg-gray-700"
            >
              <Edit size={14} /> Edit
            </button>
          )}
          {canDelete && (
            <button
              type="button"
              role="menuitem"
              disabled={!ledgerGroup.id}
              onClick={() => runAction(() => onDelete(ledgerGroup))}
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

const AllLedgerGroupForm = () => {
  const [paginationParams, setPaginationParams] = useState({
    pageSize: 9,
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

  const [addModal, setAddModal] = useState(false);
  const { menuStatus } = usePermissions();
  const [params, setParams] = useState("");
  const query = `?pageSize=${paginationParams.pageSize}&pageIndex=${paginationParams.pageIndex}&IsPagination=${paginationParams.isPagination}`;
  const { canEdit, canDelete, canAdd } = useMenuPermissionData(menuStatus);
  const form = useForm<IFilterLedgerGroupByDate>({
    defaultValues: {
      name: "",
      startDate: "",
      endDate: "",
    },
  });
  const { data: allMasters } = useGetAllMaster();
  const fullQuery = query + (params || "");
  const [selectedId, setSelectedId] = useState<string>("");
  const [showLedger, setShowLedger] = useState<boolean>(false);
  const [deleteTarget, setDeleteTarget] = useState<ILedgerGroup | null>(null);
  const handleSubmit = useForm<SearchParam>({
    defaultValues: {},
  });

  const {
    data: filteredLedgerGroup,
    refetch,
    isLoading,
  } = useFilterLedgerGroupByDate(fullQuery);

  useEffect(() => {
    refetch();
  }, [paginationParams, refetch]);

  const { handleError, clearError } = useErrorHandler();
  const [openFilter, setOpenFilter] = useState(false);

  const onSubmit: SubmitHandler<IFilterLedgerGroupByDate> = async (
    formData
  ) => {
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
  const deleteLedger = useRemoveLedgerGroup();
  const handleDelete = async (id: string) => {
    try {
      await deleteLedger.mutateAsync(id);
      toast.success("Ledger group deleted successfully!");
      refetch();
    } catch {
      toast.error("Error deleting ledger group.");
    }
  };
  const refForInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    refForInput.current?.focus();
  }, []);

  const formRef = useRef<DateRangeFilterRef>(null);

  const onClearClick = () => {
    refetch();
    setParams("");
    formRef.current?.handleClear();
    form.reset();
  };

  return (
    <>
      <div className="p-4 sm:p-6">
        <div className="bg-white dark:bg-[#353535] border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <div className="flex w-full justify-between p-3 px-4 pt-4 items-center ">
            <h1 className=" text-xl font-semibold ">All Ledger Group</h1>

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
                  text="Add New Ledger Group"
                  onClick={() => setAddModal(true)}
                  className="!text-md !font-bold"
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

                <div className="flex gap-2 ml-auto">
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

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-gray-50 dark:text-white text-gray-700 dark:bg-[#80878c] uppercase text-sm font-semibold border-b border-gray-200 text-center">
                  <th className="px-4 py-3 w-[60px]">S.N</th>
                  <th className="px-4 py-3">Ledger Group Name</th>
                  <th className="px-4 py-3">Master</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>

              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="p-4 text-center text-gray-500">
                      Loading Ledgers...
                    </td>
                  </tr>
                ) : filteredLedgerGroup?.Items &&
                  filteredLedgerGroup?.Items.length > 0 ? (
                  filteredLedgerGroup?.Items.map(
                    (LedgerGroup: ILedgerGroup, index: number) => (
                      <tr
                        key={index}
                        className="hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors border-b border-gray-100 dark:text-gray-100 text-gray-700"
                      >
                        <td className="py-3 px-4">{index + 1}</td>
                        <td className="py-3 px-4">{LedgerGroup.name}</td>
                        <td className="py-3 px-4">
                          {
                            allMasters?.Items?.find(
                              (i) => i.id === LedgerGroup?.masterId
                            )?.Name
                          }
                        </td>
                        <td className="py-3 px-4">
                          <LedgerGroupActionMenu
                            ledgerGroup={LedgerGroup}
                            canEdit={canEdit}
                            canDelete={canDelete}
                            onEdit={(selectedLedgerGroup) => {
                              setSelectedId(selectedLedgerGroup.id ?? "");
                              setShowLedger(true);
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
                      colSpan={7}
                      className="p-4 text-center text-gray-500 italic"
                    >
                      No Ledgers found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <AddLedger visible={addModal} onClose={() => setAddModal(false)} />
          {showLedger && selectedId && (
            <EditSubLedgerGroup
              LedgerGroupId={selectedId}
              visible={showLedger}
              onClose={() => setShowLedger(false)}
            />
          )}
          <DeleteComponents
            visible={Boolean(deleteTarget)}
            id={deleteTarget?.id ?? ""}
            title="Delete Ledger Group"
            description="Are you sure you want to delete this Ledger Group?"
            onClose={() => setDeleteTarget(null)}
            onConfirm={handleDelete}
          />
          {filteredLedgerGroup?.Items &&
            filteredLedgerGroup?.Items.length > 0 && (
              <div className="my-2">
                <Pagination
                  form={handleSubmit}
                  pagination={{
                    currentPage: filteredLedgerGroup?.PageIndex ?? 1,
                    firstPage: filteredLedgerGroup?.FirstPage ?? 1,
                    lastPage: filteredLedgerGroup?.LastPage ?? 1,
                    nextPage: filteredLedgerGroup?.NextPage ?? 1,
                    previousPage: filteredLedgerGroup?.PreviousPage ?? 1,
                  }}
                  handleSearch={handleSearch}
                />
              </div>
            )}
        </div>
      </div>
    </>
  );
};

export default AllLedgerGroupForm;
