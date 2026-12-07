"use client";
import { MouseEvent, useEffect } from "react";
import { ButtonElement } from "@/components/Buttons/ButtonElement";
import { useForm, SubmitHandler, useWatch } from "react-hook-form";
import { useGetAllClass } from "../../Class/hooks";
import { useGenerateSeatPlanning, useGetClassByExamSessionId } from "../hooks";
import { ISeatPlanningRequest } from "../types/IExamSession";
import useErrorHandler from "@/components/helpers/ErrorHandling";
import { Toast } from "@/components/Toast/toast";
import toast from "react-hot-toast";

interface Props {
  examSessionId: string;
  visible: boolean;
  onClose: () => void;
}

const AssignClassToExamSession = ({
  examSessionId,
  visible,
  onClose,
}: Props) => {
  const form = useForm<ISeatPlanningRequest>({
    defaultValues: {
      examSessionId: examSessionId,
      classIds: [],
    },
  });

  const { data: classes, isLoading } = useGetAllClass();
  const generateSeatPlanning = useGenerateSeatPlanning();
  const { data: assignedData } = useGetClassByExamSessionId(examSessionId);
  const { handleError, clearError } = useErrorHandler();
  const assignedClassIds = assignedData?.Items?.[0]?.classIds;
  const selectedClassIds =
    useWatch({ control: form.control, name: "classIds" }) ?? [];

  useEffect(() => {
    if (!assignedClassIds) return;
    const classIds = [...assignedClassIds];
    form.setValue("classIds", classIds);
  }, [assignedClassIds, form]);

  const toggleClass = (classId: string) => {
    const updated = selectedClassIds.includes(classId)
      ? selectedClassIds.filter((id) => id !== classId)
      : [...selectedClassIds, classId];
    form.setValue("classIds", updated);
  };

  const onSubmit: SubmitHandler<ISeatPlanningRequest> = async (formData) => {
    clearError();
    if (formData.classIds.length === 0) {
      Toast.error("Select at least one class.");
      return;
    }

    try {
      await toast.promise(
        generateSeatPlanning.mutateAsync({
          examSessionId,
          classIds: formData.classIds,
        }),
        {
          loading: "Assigning Classes...",
          success: "Successfully Assigned Classes",
        }
      );
      onClose();
    } catch (error) {
      console.error("Failed to assign classes to exam session:", error);
      const errorMsg = handleError(error);
      Toast.error(errorMsg);
    }
  };

  const handleOnClose = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLDivElement).id === "modal-bg") onClose();
  };

  if (!visible) return null;

  return (
    <div
      id="modal-bg"
      onClick={handleOnClose}
      className="fixed inset-0 bg-black/20 flex items-center justify-center z-50"
    >
      <div className="w-[16rem] bg-white p-4 rounded-lg shadow-lg">
        <h1 className="text-xl font-semibold mb-3">Assign Classes</h1>

        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="max-h-60 overflow-y-auto">
            {classes?.Items && classes.Items.length > 0 ? (
              classes.Items.map((cls) => {
                return (
                  <label
                    key={cls.id}
                    className="flex items-center gap-2 py-1 cursor-pointer"
                  >
                    {cls.id && (
                      <input
                        type="checkbox"
                        checked={selectedClassIds.includes(String(cls.id))}
                        onChange={() => toggleClass(String(cls.id))}
                      />
                    )}

                    <span className="text-md font-medium">{cls.name}</span>
                  </label>
                );
              })
            ) : !isLoading ? (
              <p className="text-sm">No classes found</p>
            ) : (
              <p className="text-sm text-gray-500">Loading...</p>
            )}
          </div>

          <div className="flex justify-center mt-4">
            <ButtonElement
              type="submit"
              customStyle="hover:bg-blue-700 transition-all"
              text="Submit"
            />
          </div>
        </form>
      </div>
    </div>
  );
};

export default AssignClassToExamSession;
