"use client";
import { FieldPath, SubmitHandler, UseFormReturn, useFieldArray } from "react-hook-form";
import { InputElement } from "@/components/Input/InputElement";
import { ButtonElement } from "@/components/Buttons/ButtonElement";
import { Toast } from "@/components/Toast/toast";
import { X } from "lucide-react";
import { IExam } from "../types/IExams";
import { useAddExam } from "../hooks";
import toast from "react-hot-toast";
import useErrorHandler from "@/components/helpers/ErrorHandling";
import { AppCombobox } from "@/components/Input/ComboBox";
import { useState, useEffect } from "react";
import { useFilterClassByDate } from "../../Class/hooks";
import { useGetSubjectByClassId } from "../../Subject/hooks";
import { validateExamSubjects } from "../validators/examValidation";
import { useExamValidation } from "../hooks/useExamValidation";
import { useEditExam, useGetExamById } from "../hooks";

type Props = {
  form: UseFormReturn<IExam>;
  onClose: () => void;
  ExamId?: string;
};

const toDateInputValue = (value?: string | Date) => {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
};

const AddExamForm = ({ form, onClose, ExamId }: Props) => {
  const addExam = useAddExam();
  const editExam = useEditExam();
  const { data: examData } = useGetExamById(ExamId ?? "");
  const { handleError, clearError } = useErrorHandler();
  const { data: allClass } = useFilterClassByDate("?IsPagination=false");

  const [selectedClass, setSelectedClass] = useState<string>("");
  const selectedClassName = allClass?.Items?.find(
    (classItem) => classItem.id === selectedClass
  )?.name;
  const classLevel = selectedClassName?.match(/\d+/)?.[0];
  const practicalMarksMax =
    classLevel !== undefined && Number(classLevel) <= 8 ? 50 : 25;
  useExamValidation(form, practicalMarksMax);
  const isEdit = Boolean(ExamId);

  useEffect(() => {
    if (!examData) return;
    const subjects =
      examData.examSubjects ?? (examData as any).ExamSubjectDTOs ?? [];
    form.reset({
      name: examData.name,
      examDate: undefined,
      isfinalExam: examData.isfinalExam,
      classId: examData.classId,
      schoolId: examData.schoolId,
      examSubjects: subjects.map((s: any) => ({
        examSubjectId: s.id ?? s.examSubjectId ?? "",
        subjectId: s.subjectId,
        passMarksPr: s.passMarksPr ?? 0,
        fullMarksPr: s.fullMarksPr ?? 0,
        passMarksTh: s.passMarksTh ?? 0,
        fullMarksTh: s.fullMarksTh ?? 0,
        examDate: toDateInputValue(s.examDate),
      })),
    });
    setSelectedClass(examData.classId);
  }, [examData, form]);

  const { data: allSubjects, isLoading: subjectsLoading } =
    useGetSubjectByClassId(selectedClass);

  const { fields, replace, remove } = useFieldArray({
    name: "examSubjects",
    control: form.control,
  });


  // Auto-populate subjects when class changes
  useEffect(() => {
    if (!allSubjects || isEdit) return;

    replace(
      allSubjects.map((subject) => ({
        subjectId: subject.id,
        subjectName: subject.subjectName,
        fullMarksPr: 0,
        passMarksPr: 0,
        fullMarksTh: 0,
        passMarksTh: 0,
        examDate: "",
      }))
    );
  }, [allSubjects, isEdit]);

  const handleClose = () => {
    form.reset({
      name: "",
      examDate: undefined,
      isfinalExam: false,
      classId: "",
      schoolId: "",
      examSubjects: [],
    });
    setSelectedClass("");
    onClose();
  };

  const onSubmit: SubmitHandler<IExam> = async (data) => {
    clearError();

    const errors = validateExamSubjects(
      data.examSubjects,
      practicalMarksMax
    );

    if (errors.length) {
      errors.forEach(({ field, message }) => {
        form.setError(field as FieldPath<IExam>, {
          type: "manual",
          message,
        });
      });
      return;
    }

    const examSubjects = (data.examSubjects ?? []).map((s) => ({
      ...(isEdit && s.examSubjectId ? { examSubjectId: s.examSubjectId } : {}),
      subjectId: s.subjectId,
      passMarksPr: parseFloat(String(s.passMarksPr)),
      fullMarksPr: parseFloat(String(s.fullMarksPr)),
      passMarksTh: parseFloat(String(s.passMarksTh)),
      fullMarksTh: parseFloat(String(s.fullMarksTh)),
      examDate: s.examDate ? new Date(s.examDate).toISOString() : "",
    }));
    const formattedData = {
      ...(isEdit ? { id: ExamId } : {}),
      name: data.name,
      isfinalExam: data.isfinalExam || false,
      classId: data.classId,
      ...(isEdit
        ? { updateExamSubjectDTOs: examSubjects }
        : { examSubjects }),
    };

    try {
      await toast.promise(
        isEdit
          ? editExam.mutateAsync({ id: ExamId!, data: formattedData as any })
          : addExam.mutateAsync(formattedData as any),
        {
          loading: isEdit ? "Updating Exam..." : "Adding Exam...",
          success: isEdit
            ? "Successfully Updated Exam"
            : "Successfully added Exam",
        }
      );
      handleClose();
    } catch (error) {
      const errorMsg = handleError(error);
      Toast.error(errorMsg);
    }
  };

  const visibleErrors = Object.entries(form.formState.errors).filter(
    ([field]) => field !== "examSubjects"
  );

  return (
    <div className="w-full relative dark:text-white">
      <fieldset>
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 id={isEdit ? "edit-exam-dialog-title" : undefined} className="text-xl font-semibold">
            {isEdit ? "Update Exam" : "Add Exam"}
          </h1>
          <button type="button" onClick={handleClose}>
            <X strokeWidth={3} />
          </button>
        </div>

        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="overflow-visible"
        >
          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 overflow-visible">
            <InputElement
              label="Exam Name"
              form={form}
              name="name"
              placeholder="Enter Name"
              required
            />

            <div className="relative z-0">
              <AppCombobox
                label="Class"
                name="classId"
                form={form}
                value={selectedClass}
                options={allClass?.Items ?? []}
                selected={
                  allClass?.Items?.find((e) => e.id === selectedClass) || null
                }
                onSelect={(cls) => {
                  const id = cls?.id ?? "";
                  setSelectedClass(id);
                  form.setValue("classId", id);
                  // Clear subjects immediately on class change
                  replace([]);
                }}
                getLabel={(e) => e?.name ?? ""}
                getValue={(e) => e?.id ?? ""}
                dropdownPositionClass="absolute top-full left-0 right-0 mt-1 z-50"
              />
            </div>
          </div>

          {/* Subjects Section */}
          <div className="relative mt-6 z-0">
            <div className="flex items-center gap-3 mb-3">
              <h2 className="font-semibold">Exam Subjects</h2>
              {subjectsLoading && selectedClass && (
                <span className="text-sm text-blue-400 animate-pulse">
                  Loading subjects...
                </span>
              )}
            </div>

            {!selectedClass && (
              <p className="text-sm text-gray-400 dark:text-gray-500 mb-3">
                Select a class above to load its subjects automatically.
              </p>
            )}

            {selectedClass && !subjectsLoading && fields.length === 0 && (
              <p className="text-sm text-gray-400 dark:text-gray-500 mb-3">
                No subjects found for this class.
              </p>
            )}

            {fields.map((field, index) => (
              <div
                key={field.id}
                className="relative border border-gray-200 dark:border-zinc-600 rounded-lg p-4 mb-3"
              >
                {/* X Button */}
                <button
                  type="button"
                  onClick={() => remove(index)}
                  className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full
                 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/20 transition-colors"
                >
                  <X size={18} />
                </button>

                <p className="mb-3 text-sm font-semibold text-gray-600 dark:text-gray-300">
                  {allSubjects?.find(
                    (s) => s.id === form.watch(`examSubjects.${index}.subjectId`)
                  )?.subjectName ?? `Subject ${index + 1}`}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <InputElement
                    label="Exam Date"
                    form={form}
                    name={`examSubjects.${index}.examDate`}
                    inputType="date"
                    isExpiryDate
                    required
                  />
                  <InputElement
                    label="Full Marks (Theory)"
                    form={form}
                    name={`examSubjects.${index}.fullMarksTh`}
                    type="number"
                    step="0.01"
                    min={0}
                    max={75}
                    placeholder="0.00"
                    required
                  />

                  <InputElement
                    label="Pass Marks (Theory)"
                    form={form}
                    name={`examSubjects.${index}.passMarksTh`}
                    type="number"
                    step="0.01"
                    min={0}
                    max={75}
                    placeholder="0.00"
                    required
                  />

                  <InputElement
                    label="Full Marks (Practical)"
                    form={form}
                    name={`examSubjects.${index}.fullMarksPr`}
                    type="number"
                    step="0.01"
                    min={0}
                    max={practicalMarksMax}
                    placeholder="0.00"
                  />

                  <InputElement
                    label="Pass Marks (Practical)"
                    form={form}
                    name={`examSubjects.${index}.passMarksPr`}
                    type="number"
                    step="0.01"
                    min={0}
                    max={practicalMarksMax}
                    placeholder="0.00"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Submit */}
          <div className="flex flex-col items-center mt-6 gap-2">
            <ButtonElement
              type="button"
              text={isEdit ? "Update" : "Submit"}
              onClick={() =>
                form.handleSubmit(onSubmit, (errors) => {
                  console.error("Form validation errors:", errors);
                  Toast.error("Please fill in all required fields.");
                })()
              }
            />
            {visibleErrors.length > 0 && (
              <p className="text-xs text-red-500">
                {visibleErrors.map(([key, val]: any) => (
                  <span key={key} className="block">
                    {key}: {val?.message || "Required"}
                  </span>
                ))}
              </p>
            )}
          </div>
        </form>
      </fieldset>
    </div>
  );
};

export default AddExamForm;
