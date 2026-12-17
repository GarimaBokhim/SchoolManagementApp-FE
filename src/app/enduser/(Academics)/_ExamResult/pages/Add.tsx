"use client";
import { useForm } from "react-hook-form";
import { IExamResult } from "../types/IExamResults";
// import { ExamResultValidator } from "../validators/index";
import AddExamResultForm from "../components/AddExamResultForm";

interface Props {
  visible: boolean;
  onClose?: () => void;
}
const AddExamResult = ({ visible, onClose }: Props) => {
  const form = useForm<IExamResult>({
    defaultValues: {
      id: "",
      examId: "",
      studentId: "",
      remarks: "",
      marksObtained: [],
    },

    // resolver: yupResolver(ExamResultValidator),
  });
  const handleOnClose = () => {
    if (onClose) onClose();
  };
  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[100] ml-12 flex items-start justify-center overflow-y-auto bg-black/40 p-3 backdrop-blur-sm sm:ml-16 sm:p-5 md:ml-64 md:items-center"
    >
      <div
        className="my-auto max-h-[94vh] w-full max-w-[min(96vw,1400px)] overflow-y-auto rounded-xl bg-[#FBFBFB] p-5 shadow-2xl dark:bg-[#27272a] sm:p-7"
      >
        <AddExamResultForm form={form} onClose={handleOnClose} />
      </div>
    </div>
  );
};
export default AddExamResult;
