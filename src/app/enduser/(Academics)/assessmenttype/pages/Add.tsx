"use client";

import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import AddAssessmentTypeForm from "../components/AddAssessmentTypeForm";
import { IAssessmentType } from "../types/IAssessmentType";
import { AssessmentTypeValidator } from "../validators/assessmentTypeValidation";

type Props = {
  visible: boolean;
  onClose: () => void;
};

export default function AddAssessmentType({ visible, onClose }: Props) {
  const form = useForm<IAssessmentType>({
    defaultValues: {
      name: "",
    },
    resolver: yupResolver(AssessmentTypeValidator),
  });

  if (!visible) return null;

  return (
    <div
      className="fixed inset-y-0 left-0 right-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm sm:left-16 md:left-64"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-assessment-type-title"
    >
      <div className="max-h-[95vh] w-full max-w-xl overflow-auto rounded-lg bg-white shadow-lg dark:bg-zinc-800">
        <AddAssessmentTypeForm form={form} onClose={onClose} />
      </div>
    </div>
  );
}
