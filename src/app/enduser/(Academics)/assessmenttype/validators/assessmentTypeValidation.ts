import * as Yup from "yup";

export const AssessmentTypeValidator = Yup.object().shape({
  name: Yup.string()
    .trim()
    .required("Assessment type name is required")
    .max(100, "Assessment type name cannot exceed 100 characters"),
});
