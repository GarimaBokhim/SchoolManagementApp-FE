"use client";
import { FieldPath, SubmitHandler, UseFormReturn, useFieldArray, useWatch } from "react-hook-form";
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
import { useGetAllClass } from "../../Class/hooks";
import { useGetSubjectByClassId } from "../../Subject/hooks";
import { validateExamSubjects } from "../validators/examValidation";
import { useExamValidation } from "../hooks/useExamValidation";
import { useEditExam, useGetExamById } from "../hooks";
import { AssessmentOption, useGetAssessmentTypes } from "../../_ExamResult/hooks";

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
  const { data: allClass } = useGetAllClass("?IsPagination=false");
  const { data: assessmentTypes = [] } = useGetAssessmentTypes();
  const [assessmentDrafts, setAssessmentDrafts] = useState<Record<string, string>>({});
  const [subjectAssessments, setSubjectAssessments] = useState<
    Record<string, { id?: string; assessmentTypeId: string; fullMarks: number }[]>
  >({});
  const isAssessment = useWatch({
    control: form.control,
    name: "isAssessment",
  });

  const [selectedClass, setSelectedClass] = useState<string>("");
  const selectedClassSymbol = allClass?.Items?.find(
    (classItem) => classItem.id === selectedClass
  )?.classSymbol;
  const practicalMarksMax =
    selectedClassSymbol !== undefined && Number(selectedClassSymbol) <= 11
      ? 50
      : 25;
  useExamValidation(form, practicalMarksMax);
  const isEdit = Boolean(ExamId);

  useEffect(() => {
    if (!examData) return;
    const subjects =
      (examData as any).ExamSubjectDTOs ??
      (examData as any).examSubjectDTOs ??
      examData.examSubjects ??
      [];
    form.reset({
      name: (examData as any).name,
      examDate: undefined,
      isfinalExam: (examData as any).isfinalExam ?? false,
      isAssessment: (examData as any).isAssessment ?? false,
      classId: (examData as any).classId,
      schoolId: (examData as any).schoolId ?? "",
      examSubjects: subjects.map((s: any) => ({
        examSubjectId: s.id ?? s.examSubjectId ?? "",
        subjectId: s.subjectId,
        passMarksPr: s.passMarksPr ?? null,
        fullMarksPr: s.fullMarksPr ?? null,
        passMarksTh: s.passMarksTh ?? 0,
        fullMarksTh: s.fullMarksTh ?? 0,
        examDate: toDateInputValue(s.examDate),
        assessments: (s.assessments ?? s.Assessments ?? []).map((assessment: any) => ({
          id: assessment.id ?? assessment.Id,
          assessmentTypeId:
            assessment.assessmentTypeId ?? assessment.AssessmentTypeId ?? "",
          fullMarks: Number(
            assessment.fullMarks ?? assessment.FullMarks ?? 0
          ),
        })),
      })),
    });
    setSubjectAssessments(
      subjects.reduce((result: Record<string, { id?: string; assessmentTypeId: string; fullMarks: number }[]>, subject: any) => {
        const subjectId = subject.subjectId;
        if (subjectId) {
          result[subjectId] = (subject.assessments ?? subject.Assessments ?? []).map(
            (assessment: any) => ({
              id: assessment.id ?? assessment.Id,
              assessmentTypeId:
                assessment.assessmentTypeId ?? assessment.AssessmentTypeId ?? "",
              fullMarks: Number(
                assessment.fullMarks ?? assessment.FullMarks ?? 0
              ),
            })
          );
        }
        return result;
      }, {})
    );
    setSelectedClass((examData as any).classId);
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
      isAssessment: false,
      classId: "",
      schoolId: "",
      examSubjects: [],
    });
    setSelectedClass("");
    setAssessmentDrafts({});
    setSubjectAssessments({});
    onClose();
  };

  const onSubmit: SubmitHandler<IExam> = async (data) => {
    clearError();

    const errors = validateExamSubjects(data.examSubjects, practicalMarksMax, data.isAssessment);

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
      passMarksPr: data.isAssessment ? 0 : (s.passMarksPr == null ? 0 : parseFloat(String(s.passMarksPr))),
      fullMarksPr: data.isAssessment ? 0 : (s.fullMarksPr == null ? 0 : parseFloat(String(s.fullMarksPr))),
      passMarksTh: parseFloat(String(s.passMarksTh)),
      fullMarksTh: parseFloat(String(s.fullMarksTh)),
      examDate: s.examDate ? new Date(s.examDate).toISOString() : "",
      ...(data.isAssessment
        ? {
            assessments: (subjectAssessments[s.subjectId] ?? []).map(
              (assessment) => ({
                ...(isEdit && assessment.id ? { id: assessment.id } : {}),
                assessmentTypeId: assessment.assessmentTypeId,
                fullMarks: Number(assessment.fullMarks),
              })
            ),
          }
        : {}),
    }));
    const formattedData = {
      ...(isEdit ? { id: ExamId } : {}),
      name: data.name,
      isfinalExam: data.isfinalExam || false,
      isAssessment: data.isAssessment || false,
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

            <label
              className={`group flex min-h-[46px] cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-2 text-sm transition-colors focus-within:ring-2 focus-within:ring-blue-500/30 ${
                isAssessment
                  ? "border-blue-300 bg-blue-50 text-blue-800 dark:border-blue-700 dark:bg-blue-950/40 dark:text-blue-200"
                  : "border-gray-200 bg-white text-gray-700 hover:border-blue-200 hover:bg-blue-50/50 dark:border-zinc-600 dark:bg-zinc-800/60 dark:text-gray-200 dark:hover:border-blue-800 dark:hover:bg-blue-950/20"
              }`}
            >
              <input
                type="checkbox"
                checked={Boolean(isAssessment)}
                onChange={(event) => form.setValue("isAssessment", event.target.checked, { shouldValidate: true })}
                className="h-4 w-4 shrink-0 cursor-pointer rounded border-gray-300 accent-blue-600"
              />
              <span className="min-w-0">
                <span className="block font-medium leading-5">Assessment</span>
                <span className="block text-xs leading-4 text-gray-500 dark:text-gray-400">
                  No practical marks
                </span>
              </span>
            </label>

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
              (() => {
                const subjectId = form.watch(`examSubjects.${index}.subjectId`) ?? "";
                const assessments = subjectAssessments[subjectId] ?? [];

                return (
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

                <div className={`grid grid-cols-1 md:grid-cols-2 ${isAssessment ? "lg:grid-cols-2" : "lg:grid-cols-4"} gap-4`}>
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

                  {!isAssessment && <InputElement
                    label="Full Marks (Practical)"
                    form={form}
                    name={`examSubjects.${index}.fullMarksPr`}
                    type="number"
                    step="0.01"
                    min={0}
                    max={practicalMarksMax}
                    placeholder="0.00"
                  />}

                  {!isAssessment && <InputElement
                    label="Pass Marks (Practical)"
                    form={form}
                    name={`examSubjects.${index}.passMarksPr`}
                    type="number"
                    step="0.01"
                    min={0}
                    max={practicalMarksMax}
                    placeholder="0.00"
                  />}
                </div>
                {isAssessment && (
                  <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-3 dark:border-zinc-600 dark:bg-zinc-800/40">
                    <div className="mb-3 flex items-center gap-2">
                      <div className="min-w-0 flex-1">
                        <AppCombobox<AssessmentOption>
                          name={`assessmentType.${field.id}`}
                          label="Assessment type"
                          placeholder="Assessment type"
                          dropdownPositionClass="absolute top-full left-0 right-0 mt-1"
                          options={assessmentTypes.filter(
                            (option) =>
                              !assessments
                                .some((assessment) => assessment.assessmentTypeId === option.id)
                          )}
                          value={assessmentDrafts[field.id] ?? ""}
                          selected={
                            assessmentTypes.find(
                              (option) => option.id === assessmentDrafts[field.id]
                            ) ?? undefined
                          }
                          onSelect={(option) =>
                            setAssessmentDrafts((previous) => ({
                              ...previous,
                              [field.id]: option?.id ?? "",
                            }))
                          }
                          getLabel={(option) => option.name}
                          getValue={(option) => option.id}
                        />
                      </div>
                      <ButtonElement
                        type="button"
                        text="Add"
                        onClick={() => {
                          const assessmentTypeId = assessmentDrafts[field.id];
                          if (!subjectId || !assessmentTypeId) return;

                          setSubjectAssessments((previous) => ({
                            ...previous,
                            [subjectId]: [
                              ...(previous[subjectId] ?? []),
                              { assessmentTypeId, fullMarks: 0 },
                            ],
                          }));
                          setAssessmentDrafts((previous) => ({
                            ...previous,
                            [field.id]: "",
                          }));
                        }}
                      />
                    </div>

                    {assessments.length > 0 ? (
                      <div className="space-y-2">
                        {assessments.map(
                          (assessment, assessmentIndex) => (
                            <div
                              key={`${assessment.assessmentTypeId}-${assessmentIndex}`}
                              className="grid grid-cols-1 items-center gap-3 rounded-md bg-white p-3 dark:bg-zinc-900 sm:grid-cols-[minmax(0,1fr)_18rem_auto]"
                            >
                              <span className="text-sm font-medium">
                                {assessmentTypes.find(
                                  (option) => option.id === assessment.assessmentTypeId
                                )?.name ?? "Assessment"}
                              </span>
                              <label className="flex flex-col gap-1 text-sm font-medium text-gray-600 dark:text-gray-300">
                                Full Marks
                                <input
                                  type="number"
                                  step="0.01"
                                  min={0}
                                  value={assessment.fullMarks}
                                  autoFocus={assessmentIndex === assessments.length - 1}
                                  onChange={(event) => {
                                    const fullMarks = Number(event.target.value);
                                    setSubjectAssessments((previous) => ({
                                      ...previous,
                                      [subjectId]: (previous[subjectId] ?? []).map(
                                        (item, itemIndex) =>
                                          itemIndex === assessmentIndex
                                            ? { ...item, fullMarks }
                                            : item
                                      ),
                                    }));
                                  }}
                                  className="w-full rounded-lg border-2 border-blue-300 bg-white px-3 py-2.5 text-base text-gray-900 outline-none ring-0 transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 dark:border-blue-700 dark:bg-zinc-800 dark:text-white"
                                />
                              </label>
                              <button
                                type="button"
                                aria-label="Remove assessment"
                                onClick={() => {
                                  setSubjectAssessments((previous) => ({
                                    ...previous,
                                    [subjectId]: (previous[subjectId] ?? []).filter(
                                      (_, itemIndex) => itemIndex !== assessmentIndex
                                    ),
                                  }));
                                }}
                                className="rounded-md p-2 text-slate-400 hover:text-red-600"
                              >
                                <X size={16} />
                              </button>
                            </div>
                          )
                        )}
                      </div>
                    ) : (
                      <p className="rounded-md border border-dashed border-gray-300 px-3 py-3 text-center text-sm text-gray-500 dark:border-zinc-600">
                        No assessments added yet.
                      </p>
                    )}
                    {!assessmentTypes.length && (
                      <p className="mt-2 text-xs text-amber-600">
                        Assessment types could not be loaded.
                      </p>
                    )}
                  </div>
                )}
              </div>
                );
              })()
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
