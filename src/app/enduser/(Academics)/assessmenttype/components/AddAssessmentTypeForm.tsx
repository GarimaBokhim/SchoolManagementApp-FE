"use client";

import { useEffect } from "react";
import { SubmitHandler, UseFormReturn } from "react-hook-form";
import toast from "react-hot-toast";
import { X } from "lucide-react";
import { InputElement } from "@/components/Input/InputElement";
import { ButtonElement } from "@/components/Buttons/ButtonElement";
import { Toast } from "@/components/Toast/toast";
import useErrorHandler from "@/components/helpers/ErrorHandling";
import { IAssessmentType } from "../types/IAssessmentType";
import {
  useAddAssessmentType,
  useEditAssessmentType,
  useGetAssessmentTypeById,
} from "../hooks";

type Props = {
  form: UseFormReturn<IAssessmentType>;
  onClose: () => void;
  assessmentTypeId?: string;
};

export default function AddAssessmentTypeForm({
  form,
  onClose,
  assessmentTypeId,
}: Props) {
  const addAssessmentType = useAddAssessmentType();
  const editAssessmentType = useEditAssessmentType();
  const { data: assessmentTypeData } = useGetAssessmentTypeById(
    assessmentTypeId ?? "",
  );
  const { handleError, clearError } = useErrorHandler();
  const isEdit = Boolean(assessmentTypeId);

  useEffect(() => {
    if (assessmentTypeData) {
      form.reset({ name: assessmentTypeData.name ?? "" });
    }
  }, [assessmentTypeData, form]);

  const handleClose = () => {
    form.reset({ name: "" });
    onClose();
  };

  const onSubmit: SubmitHandler<IAssessmentType> = async (data) => {
    clearError();

    try {
      await toast.promise(
        isEdit
          ? editAssessmentType.mutateAsync({
              id: assessmentTypeId!,
              data: { name: data.name.trim() },
            })
          : addAssessmentType.mutateAsync({ name: data.name.trim() }),
        {
          loading: isEdit
            ? "Updating assessment type..."
            : "Adding assessment type...",
          success: isEdit
            ? "Assessment type updated successfully!"
            : "Assessment type added successfully!",
        },
      );
      handleClose();
    } catch (error) {
      Toast.error(handleError(error));
    }
  };

  return (
    <div className="relative h-full w-full bg-white p-4 dark:bg-zinc-800">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-800 dark:text-slate-100">
          {isEdit ? "Edit Assessment Type" : "Add Assessment Type"}
        </h1>
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close"
          className="text-2xl text-red-400 hover:text-red-500"
        >
          <X strokeWidth={3} />
        </button>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)}>
        <InputElement
          label="Assessment Type Name"
          form={form}
          name="name"
          placeholder="Enter assessment type name"
          required
        />

        <div className="mt-6 flex justify-center">
          <ButtonElement
            type="submit"
            text={isEdit ? "Update" : "Submit"}
            isLoading={
              addAssessmentType.isPending || editAssessmentType.isPending
            }
            disabled={
              addAssessmentType.isPending || editAssessmentType.isPending
            }
          />
        </div>
      </form>
    </div>
  );
}
