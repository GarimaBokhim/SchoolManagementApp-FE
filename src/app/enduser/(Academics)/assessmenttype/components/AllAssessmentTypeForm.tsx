"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Edit, Filter, MoreVertical, Plus, RotateCcw, Trash2 } from "lucide-react";
import AddAssessmentType from "../pages/Add";
import EditAssessmentType from "../pages/Edit";
import { ButtonElement } from "@/components/Buttons/ButtonElement";
import Pagination from "@/components/Pagination";
import { useFilterAssessmentType, useGetAssessmentTypeOptions } from "../hooks";
import { IAssessmentType } from "../types/IAssessmentType";
import DeleteComponents from "@/components/DeleteComponent/DeleteComponents";
import { AppCombobox } from "@/components/Input/ComboBox";
import toast from "react-hot-toast";
import { useRemoveAssessmentType } from "../hooks";

function AssessmentTypeActionMenu({
  item,
  onEdit,
  onDelete,
}: {
  item: IAssessmentType;
  onEdit: (item: IAssessmentType) => void;
  onDelete: (item: IAssessmentType) => void;
}) {
  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState<React.CSSProperties>({});
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const calculatePosition = useCallback(() => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    setMenuStyle({
      position: "fixed",
      right: window.innerWidth - rect.right,
      top: rect.bottom + 4,
      width: 210,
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

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    window.addEventListener("resize", calculatePosition);
    window.addEventListener("scroll", calculatePosition, true);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("resize", calculatePosition);
      window.removeEventListener("scroll", calculatePosition, true);
    };
  }, [open, calculatePosition]);

  return (
    <div className="flex justify-center">
      <button
        ref={buttonRef}
        type="button"
        aria-label={`Actions for ${item.name}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => {
          if (!open) calculatePosition();
          setOpen((previous) => !previous);
        }}
        className="rounded-full p-2 transition-colors hover:bg-gray-100 dark:hover:bg-zinc-700"
      >
        <MoreVertical size={18} className="text-gray-600 dark:text-gray-300" />
      </button>
      {open && (
        <div
          ref={menuRef}
          role="menu"
          style={menuStyle}
          className="rounded-md border border-gray-200 bg-white py-1 shadow-lg dark:border-zinc-700 dark:bg-zinc-800"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onEdit(item);
            }}
            className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-zinc-700"
          >
            <span className="flex items-center gap-2">
              <Edit size={14} /> Edit
            </span>
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              onDelete(item);
            }}
            className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-gray-100 dark:text-red-400 dark:hover:bg-zinc-700"
          >
            <span className="flex items-center gap-2">
              <Trash2 size={14} /> Delete
            </span>
          </button>
        </div>
      )}
    </div>
  );
}

export default function AllAssessmentTypeForm() {
  const [isAddVisible, setIsAddVisible] = useState(false);
  const [editAssessmentTypeId, setEditAssessmentTypeId] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<IAssessmentType | null>(null);
  const [openFilter, setOpenFilter] = useState(false);
  const [filterName, setFilterName] = useState("");
  const [appliedName, setAppliedName] = useState("");
  const { data: assessmentTypeOptions = [] } = useGetAssessmentTypeOptions();
  const paginationForm = useForm({
    defaultValues: {
      pageIndex: 1,
      pageSize: 10,
      isPagination: true,
    },
  });
  const [paginationParams, setPaginationParams] = useState({
    pageIndex: 1,
    pageSize: 10,
  });
  const nameQuery = appliedName
    ? `&name=${encodeURIComponent(appliedName)}`
    : "";
  const query = `?pageIndex=${paginationParams.pageIndex}&pageSize=${paginationParams.pageSize}&IsPagination=true${nameQuery}`;
  const { data, isLoading, refetch } = useFilterAssessmentType(query);
  const removeAssessmentType = useRemoveAssessmentType();

  useEffect(() => {
    refetch();
  }, [paginationParams, refetch]);

  const handleSearch = (params: {
    pageIndex: number;
    pageSize: number;
    isPagination: boolean;
  }) => {
    setPaginationParams({
      pageIndex: params.pageIndex,
      pageSize: params.pageSize,
    });
  };

  const applyFilter = () => {
    setPaginationParams((current) => ({ ...current, pageIndex: 1 }));
    setAppliedName(filterName.trim());
  };

  const clearFilter = () => {
    setFilterName("");
    setAppliedName("");
    setPaginationParams((current) => ({ ...current, pageIndex: 1 }));
  };

  const handleDelete = async (id: string) => {
    try {
      await removeAssessmentType.mutateAsync(id);
      toast.success("Assessment type deleted successfully!");
      refetch();
    } catch {
      toast.error("Error deleting assessment type.");
    }
  };

  return (
    <div className="p-4">
      <div className="rounded-xl border border-gray-200 bg-white dark:border-zinc-700 dark:bg-zinc-800">
        <div className="flex w-full items-center justify-between p-3 px-4 pt-4">
          <h1 className="text-xl font-semibold">All Assessment Type</h1>
          <div className="flex items-center space-x-3">
            <ButtonElement
              type="button"
              text="Filter"
              icon={<Filter size={14} />}
              onClick={() => setOpenFilter((previous) => !previous)}
              className="!bg-emerald-600 hover:!bg-emerald-700"
            />
            <ButtonElement
              type="button"
              text="Add New Assessment Type"
              icon={<Plus size={20} />}
              onClick={() => setIsAddVisible(true)}
              className="!font-bold"
            />
          </div>
        </div>

        {openFilter && (
          <div className="mb-6 border border-gray-200 bg-white p-5 shadow-sm dark:border-zinc-700 dark:bg-zinc-800">
            <div className="flex flex-wrap items-end gap-4 md:gap-6">
              <div className="min-w-[240px] flex-1">
                <AppCombobox
                  label="Assessment Type"
                  name="assessmentTypeFilter"
                  options={assessmentTypeOptions}
                  value={filterName}
                  selected={
                    assessmentTypeOptions.find(
                      (option) => option.name === filterName,
                    ) ?? undefined
                  }
                  placeholder="Select or search assessment type"
                  dropdownPositionClass="fixed"
                  dropDownWidth="w-[24rem]"
                  onSelect={(option) => setFilterName(option?.name ?? "")}
                  getLabel={(option) => option.name}
                  getValue={(option) => option.name}
                />
              </div>
              <div className="ml-auto flex gap-2">
                <ButtonElement
                  type="button"
                  text="Filter"
                  icon={<Filter size={14} />}
                  onClick={applyFilter}
                  className="!bg-emerald-600 hover:!bg-emerald-700"
                />
                <ButtonElement
                  type="button"
                  text="Clear"
                  icon={<RotateCcw size={14} />}
                  onClick={clearFilter}
                  className="!bg-gray-500 hover:!bg-gray-600"
                />
              </div>
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
          <thead className="border-b border-gray-200 bg-gray-50 text-sm font-semibold uppercase text-gray-700 dark:border-zinc-700 dark:bg-zinc-700 dark:text-white">
            <tr>
              <th className="w-[60px] px-4 py-3 text-left">S.N</th>
              <th className="px-4 py-3 text-center">Assessment Type</th>
              <th className="w-[180px] px-4 py-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={3} className="p-4 text-center text-gray-500">
                  Loading assessment types...
                </td>
              </tr>
            ) : data?.Items?.length ? (
              data.Items.map((item, index) => (
                <tr
                  key={item.id ?? item.name}
                  className="border-b border-gray-100 transition-colors hover:bg-gray-50 dark:border-zinc-700 dark:hover:bg-zinc-700"
                >
                  <td className="px-4 py-3 text-center">
                    {(paginationParams.pageIndex - 1) *
                      paginationParams.pageSize +
                      index +
                      1}
                  </td>
                  <td className="px-4 py-3 text-center">{item.name}</td>
                  <td className="px-4 py-3">
                    <AssessmentTypeActionMenu
                      item={item}
                      onEdit={(selectedItem) =>
                        setEditAssessmentTypeId(selectedItem.id ?? "")
                      }
                      onDelete={setDeleteTarget}
                    />
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={3} className="p-4 text-center text-gray-500">
                  No assessment types found.
                </td>
              </tr>
            )}
          </tbody>
          </table>
        </div>

        {data?.Items?.length ? (
          <div className="mt-4 p-4">
            <Pagination
              form={paginationForm}
              pagination={{
                currentPage: data.PageIndex ?? 1,
                firstPage: data.FirstPage ?? 1,
                lastPage: data.LastPage ?? 1,
                nextPage:
                  data.PageIndex < data.TotalPages
                    ? data.PageIndex + 1
                    : data.PageIndex,
                previousPage:
                  data.PageIndex > 1 ? data.PageIndex - 1 : data.PageIndex,
              }}
              handleSearch={handleSearch}
            />
          </div>
        ) : null}
      </div>

      <AddAssessmentType
        visible={isAddVisible}
        onClose={() => setIsAddVisible(false)}
      />
      <EditAssessmentType
        visible={Boolean(editAssessmentTypeId)}
        assessmentTypeId={editAssessmentTypeId}
        onClose={() => setEditAssessmentTypeId("")}
      />
      <DeleteComponents
        visible={Boolean(deleteTarget)}
        id={deleteTarget?.id ?? ""}
        title="Delete Assessment Type"
        description={`Are you sure you want to delete ${deleteTarget?.name ?? "this assessment type"}? This action cannot be undone.`}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
