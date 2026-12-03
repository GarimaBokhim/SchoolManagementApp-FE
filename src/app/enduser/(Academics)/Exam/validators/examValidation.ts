import { IExam } from "../types/IExams";

export type ValidationError = {
  field: string;
  message: string;
};

export function validateExamSubjects(
  subjects: IExam["examSubjects"]
): ValidationError[] {
  const errors: ValidationError[] = [];

  subjects?.forEach((subject, index) => {
    const theoryFields = [
      {
        value: Number(subject.fullMarksTh),
        field: `examSubjects.${index}.fullMarksTh`,
        label: "Theory Full Marks",
        max: 75,
      },
      {
        value: Number(subject.passMarksTh),
        field: `examSubjects.${index}.passMarksTh`,
        label: "Theory Pass Marks",
        max: 75,
      },
    ];

    const practicalFields = [
      {
        value: Number(subject.fullMarksPr),
        field: `examSubjects.${index}.fullMarksPr`,
        label: "Practical Full Marks",
        max: 25,
      },
      {
        value: Number(subject.passMarksPr),
        field: `examSubjects.${index}.passMarksPr`,
        label: "Practical Pass Marks",
        max: 25,
      },
    ];

    [...theoryFields, ...practicalFields].forEach(({ value, field, label, max }) => {
      if (value > max) {
        errors.push({
          field,
          message: `${label} cannot exceed ${max}.`,
        });
      }
    });

    if (
      Number(subject.passMarksTh) <= 75 &&
      Number(subject.passMarksTh) > Number(subject.fullMarksTh)
    ) {
      errors.push({
        field: `examSubjects.${index}.passMarksTh`,
        message: "Theory Pass Marks cannot exceed Theory Full Marks.",
      });
    }

    if (
      Number(subject.passMarksPr) <= 25 &&
      Number(subject.passMarksPr) > Number(subject.fullMarksPr)
    ) {
      errors.push({
        field: `examSubjects.${index}.passMarksPr`,
        message: "Practical Pass Marks cannot exceed Practical Full Marks.",
      });
    }
  });

  return errors;
}