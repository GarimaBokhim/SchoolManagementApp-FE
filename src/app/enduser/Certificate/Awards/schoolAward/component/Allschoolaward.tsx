"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import Pagination from "@/components/Pagination";
import { ButtonElement } from "@/components/Buttons/ButtonElement";
import toast, { Toaster } from "react-hot-toast";
import useErrorHandler from "@/components/helpers/ErrorHandling";
import { Toast } from "@/components/Toast/toast";
import { Filter, MoreVertical, Plus, Printer, RotateCcw, Trash } from "lucide-react";
import DateRangeFilter, {
  DateRangeFilterRef,
} from "@/components/DateFilter/FilterComponent";
import { usePermissions } from "@/context/auth/PermissionContext";
import useMenuPermissionData from "@/app/SuperAdmin/navigation/hooks/useMenuPermissionData";

import { useFilterSchoolAwardByDate, useRemoveSchoolAward } from "../hooks";
import { IfilterSchoolAward, ISchoolAward } from "../types/Ischoolaward";
import { useGetAllSchool } from "@/app/admin/Setup/School/hooks";
import AddschoolAward from "./Addschoolaward";
import SchoolAwardCertificate from "./printawardcertificate";
import DeleteComponents from "@/components/DeleteComponent/DeleteComponents";

interface SchoolAwardActionMenuProps {
  award: ISchoolAward;
  canDelete: boolean;
  onDelete: (award: ISchoolAward) => void;
  onPrint: (award: ISchoolAward) => void;
}

const SchoolAwardActionMenu = ({
  award,
  canDelete,
  onDelete,
  onPrint,
}: SchoolAwardActionMenuProps) => {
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
        aria-label="School award actions"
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
          <button
            type="button"
            role="menuitem"
            disabled={!award.Id}
            onClick={() => runAction(() => onPrint(award))}
            className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-gray-100 disabled:opacity-50 dark:text-gray-200 dark:hover:bg-gray-700"
          >
            <Printer size={14} /> Print certificate
          </button>
          {canDelete && (
            <button
              type="button"
              role="menuitem"
              disabled={!award.Id}
              onClick={() => runAction(() => onDelete(award))}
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

const AllSchoolAwardForm = () => {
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

  const query = `?pageSize=${paginationParams.pageSize}&pageIndex=${paginationParams.pageIndex}&IsPagination=${paginationParams.isPagination}`;
  const [params, setParams] = useState("");
  const fullQuery = query + (params || "");
  const StudentAwardform = useForm<ISchoolAward>();
  const { data, refetch, isLoading } = useFilterSchoolAwardByDate(fullQuery);
  const { data: allSchools } = useGetAllSchool();
  const { menuStatus } = usePermissions();
  const { canAdd, canDelete } = useMenuPermissionData(menuStatus);
  const deleteSchoolAward = useRemoveSchoolAward();
  const [deleteTarget, setDeleteTarget] = useState<ISchoolAward | null>(null);
  const [addModal, setAddModal] = useState(false);
  const [openFilter, setOpenFilter] = useState(false);
  const [ShowAwardPrint, setShowAwardPrint] = useState(false);
  const [AwardId, setAwardId] = useState<string | null>(null);

  const form = useForm<IfilterSchoolAward>({
    defaultValues: {
      startDate: "",
      endDate: "",
    },
  });

  const { handleError, clearError } = useErrorHandler();
  const formRef = useRef<DateRangeFilterRef>(null);

  useEffect(() => {
    refetch();
  }, [paginationParams, refetch]);

  const onSubmit: SubmitHandler<IfilterSchoolAward> = async (formData) => {
    clearError();
    try {
      const queryParams = [
        formData.startDate
          ? `startDate=${encodeURIComponent(formData.startDate)}`
          : null,
        formData.endDate
          ? `endDate=${encodeURIComponent(formData.endDate)}`
          : null,
      ]
        .filter(Boolean)
        .join("&");

      setParams(queryParams ? `&${queryParams}` : "");
    } catch (error) {
      const errorMsg = handleError(error);
      Toast.error(errorMsg);
    }
  };

  const onClearClick = () => {
    refetch();
    setParams("");
    formRef.current?.handleClear();
    form.reset();
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteSchoolAward.mutateAsync(id);
      toast.success("School award deleted successfully!");
      await refetch();
    } catch (error) {
      const errorMsg = handleError(error);
      Toast.error(errorMsg);
    }
  };

 
  const getSerialNumber = (index: number) =>
    (paginationParams.pageIndex - 1) * paginationParams.pageSize + index + 1;

  return (
    <>
      <Toaster position="top-right" />

      <div className="p-4 sm:p-6">
        <div className="bg-white dark:bg-[#353535] border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          {/* Header */}
          <div className="flex justify-between p-4 items-center">
            <h1 className="text-xl font-semibold">All School Awards</h1>
            <div className="flex gap-2">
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
                />
              )}
            </div>
          </div>

          {openFilter && (
            <div className="p-4 border-t border-gray-200">
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="flex flex-wrap gap-4"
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
                  />
                  <ButtonElement
                    type="button"
                    text="Clear"
                    icon={<RotateCcw size={14} />}
                    onClick={onClearClick}
                    className="!bg-gray-500"
                  />
                </div>
              </form>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="bg-gray-100 dark:bg-gray-700">
                  <th className="px-4 py-3 text-center w-16">S.N</th>
                  <th className="px-4 py-3 text-center">School</th>
                  <th className="px-4 py-3 text-center">Awarded By</th>
                  <th className="px-4 py-3 text-center">Description</th>
                  <th className="px-4 py-3 text-center">Awarded At</th>
                
                  <th className="px-4 py-3 text-center w-28">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="p-4 text-center">
                      Loading...
                    </td>
                  </tr>
                ) : data?.Items?.length ? (
                  data.Items.map((award, index) => (
                    <tr
                      key={award.Id}
                      className="border-t hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                    >
                     
                      <td className="px-4 py-3 text-center">
                        {getSerialNumber(index)}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {allSchools?.Items?.find(
                          (i) => i.id === award.schoolId
                        )?.name}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {award.awardedBy}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {award.awardDescriptions}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {new Date(award.awardedAt).toLocaleDateString()}
                      </td>
                 
                      <td className="px-4 py-3 text-center w-28">
                        <SchoolAwardActionMenu
                          award={award}
                          canDelete={canDelete}
                          onDelete={setDeleteTarget}
                          onPrint={(selectedAward) => {
                            setShowAwardPrint(true);
                            setAwardId(selectedAward.Id || null);
                          }}
                        />
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="p-4 text-center italic text-gray-500 dark:text-gray-400"
                    >
                      No School Awards found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {data && data?.Items?.length > 0 && (
          <div className="mt-4">
            <Pagination
              form={form}
              pagination={{
                currentPage: data.PageIndex,
                firstPage: data.FirstPage,
                lastPage: data.LastPage,
                nextPage: data.NextPage,
                previousPage: data.PreviousPage,
              }}
              handleSearch={handleSearch}
            />
          </div>
        )}

        {ShowAwardPrint && (
          <SchoolAwardCertificate
            visible={ShowAwardPrint}
            onClose={() => setShowAwardPrint(false)}
            awardId={AwardId || ""}
          />
        )}

        <DeleteComponents
          visible={Boolean(deleteTarget)}
          id={deleteTarget?.Id ?? ""}
          title="Delete School Award"
          description="Are you sure you want to delete this School Award?"
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
        />

        <AddschoolAward
          form={StudentAwardform}
          visible={addModal}
          onClose={() => setAddModal(false)}
        />
      </div>
    </>
  );
};

export default AllSchoolAwardForm;