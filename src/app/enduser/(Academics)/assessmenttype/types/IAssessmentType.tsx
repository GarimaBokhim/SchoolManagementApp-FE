export interface IAssessmentType {
  id?: string;
  name: string;
}

export type AssessmentTypeRequest = {
  name: string;
};

export interface IAssessmentTypePagination {
  Items: IAssessmentType[];
  TotalItems: number;
  PageIndex: number;
  pageSize: number;
  TotalPages: number;
  FirstPage: number;
  LastPage: number;
}
