"use client";

import { useForm } from "react-hook-form";
import AddAssessmentTypeForm from "../components/AddAssessmentTypeForm";
import { IAssessmentType } from "../types/IAssessmentType";

type Props = {
  visible: boolean;
  onClose: () => void;
  assessmentTypeId: string;
};

export default function EditAssessmentType({
  visible,
  onClose,
  assessmentTypeId,
}: Props) {
  const form = useForm<IAssessmentType>({
    defaultValues: {
      name: "",
    },
  });

  if (!visible) return null;

  return (
    <div
      className="fixed inset-y-0 left-0 right-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm sm:left-16 md:left-64"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-assessment-type-title"
    >
      <div className="max-h-[95vh] w-full max-w-xl overflow-auto rounded-lg bg-white shadow-lg dark:bg-zinc-800">
        <AddAssessmentTypeForm
          form={form}
          onClose={onClose}
          assessmentTypeId={assessmentTypeId}
        />
      </div>
    </div>
  );
}
