import { useCallback, useEffect } from "react";
import { FieldPath, UseFormReturn, useWatch } from "react-hook-form";
import { IExam } from "../types/IExams";

type ExamSubject = NonNullable<IExam["examSubjects"]>[number];

export const useExamValidation = (
  form: UseFormReturn<IExam>,
  practicalMarksMax = 25
) => {
  const subjects = useWatch({
    control: form.control,
    name: "examSubjects",
  });
  const isAssessment = useWatch({ control: form.control, name: "isAssessment" });

  const validatePassMarks = useCallback((
    index: number,
    field: "passMarksTh" | "passMarksPr",
    pass: number,
    full: number,
    type: string
  ) => {
    const path = `examSubjects.${index}.${field}` as FieldPath<IExam>;
    const max = type === "Theory" ? 75 : practicalMarksMax;

    if (pass > max) {
      form.setError(path, {
        type: "manual",
        message: `${type} Pass Marks cannot exceed ${max}`,
      });
    } else if (pass > full) {
      form.setError(path, {
        type: "manual",
        message: `${type} Pass Marks cannot exceed ${type} Full Marks`,
      });
    } else {
      form.clearErrors(path);
    }
  }, [form, practicalMarksMax]);

  const validateSubject = useCallback((
    subject: ExamSubject,
    index: number
  ) => {
    const validations = [
      {
        field: "fullMarksTh",
        value: Number(subject.fullMarksTh),
        label: "Theory Full Marks",
        max: 75,
      },
      {
        field: "passMarksTh",
        value: Number(subject.passMarksTh),
        label: "Theory Pass Marks",
        max: 75,
      },
      ...(!isAssessment ? [{
        field: "fullMarksPr",
        value: Number(subject.fullMarksPr),
        label: "Practical Full Marks",
        max: practicalMarksMax,
      }, {
        field: "passMarksPr",
        value: Number(subject.passMarksPr),
        label: "Practical Pass Marks",
        max: practicalMarksMax,
      }] : []),
    ] as const;

    validations.forEach(({ field, value, label, max }) => {
      const path = `examSubjects.${index}.${field}` as FieldPath<IExam>;

      if (value > max) {
        form.setError(path, {
          type: "manual",
          message: `${label} cannot exceed ${max}`,
        });
      } else {
        form.clearErrors(path);
      }
    });

    validatePassMarks(
      index,
      "passMarksTh",
      Number(subject.passMarksTh),
      Number(subject.fullMarksTh),
      "Theory"
    );

    if (!isAssessment) validatePassMarks(
      index,
      "passMarksPr",
      Number(subject.passMarksPr),
      Number(subject.fullMarksPr),
      "Practical"
    );
  }, [form, practicalMarksMax, validatePassMarks, isAssessment]);

  useEffect(() => {
    if (!subjects) return;

    if (isAssessment) {
      form.clearErrors("examSubjects");
    }

    subjects.forEach((subject, index) => {
      validateSubject(subject, index);
    });
  }, [subjects, validateSubject, isAssessment, form]);
};
