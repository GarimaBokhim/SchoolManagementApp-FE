"use client";
import { useForm } from "react-hook-form";
import { IExam } from "../types/IExams";
import AddExamForm from "../components/AddExamForm";

interface Props {
  visible: boolean;
  onClose?: () => void;
}

const AddExam = ({ visible, onClose }: Props) => {
  const form = useForm<IExam>({
    defaultValues: {
      id: "",
      name: "",
      examDate: "" as any,
      totalMarks: 0,
      passingMarks: 0,
      classId: "",
      schoolId: "",       //  was missing — caused silent validation block
      isfinalExam: false,
      isAssessment: false,
      examSubjects: [],   //  was missing — fieldArray needs an empty array default
    },
  });

  const handleOnClose = () => {
    if (onClose) onClose();
  };

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start md:items-center justify-center 
             bg-black/40 backdrop-blur-sm ml-12 md:ml-64 sm:ml-16 xs:ml-0"
    >
      <div
        className="bg-[#FBFBFB] dark:bg-[#27272a] 
               w-full max-w-[95vw] md:max-w-[85vw] lg:max-w-[75vw] xl:max-w-[70vw]
               max-h-[95vh] md:max-h-[92vh] h-full 
               rounded-lg overflow-auto p-6 md:p-8 shadow-lg"
      >
        <AddExamForm form={form} onClose={handleOnClose} />
      </div>
    </div>
  );
};

export default AddExam;
