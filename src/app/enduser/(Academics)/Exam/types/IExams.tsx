export interface IExam {
  id?: string;
  name: string;
  examDate?: Date | string;
  isfinalExam: boolean;
  isAssessment: boolean;
  classId: string;
  schoolId: string;
  examSubjects?: IExamSubjects[];
  totalMarks?: number;
  passingMarks?: number;
}

// IExams.ts
export interface IExamSubjects {
  examSubjectId?: string;
  subjectId: string;
  passMarksPr: number | null;
  fullMarksPr: number | null;
  passMarksTh: number;
  fullMarksTh: number;
  examDate: string;
  assessments?: IExamAssessment[];
}

export interface IExamAssessment {
  id?: string;
  assessmentTypeId: string;
  fullMarks: number;
}

export interface IFilterExamByDate {
  name: string;
  startDate: string;
  endDate: string;
}
