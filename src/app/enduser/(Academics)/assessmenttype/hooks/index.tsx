import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/utils/instance";
import {
  AssessmentTypeRequest,
  IAssessmentType,
  IAssessmentTypePagination,
} from "../types/IAssessmentType";

const AssessmentTypeEndPoints = {
  createAssessmentType: "/api/Academics/AddAssessmentType",
  filterAssessmentType: "/api/Academics/FilterAssessment",
  updateAssessmentType: "/api/Academics/UpdateAssessmentType",
  getAssessmentTypeById: "/api/Academics/Assessment",
  deleteAssessmentType: "/api/Academics/DeleteAssessmentType",
};

const assessmentTypeQueryKey = "AssessmentTypes";

export const useAddAssessmentType = () => {
  const queryClient = useQueryClient();

  return useMutation<IAssessmentType, Error, AssessmentTypeRequest>({
    mutationFn: async (data) => {
      const response = await api.post<IAssessmentType>(
        AssessmentTypeEndPoints.createAssessmentType,
        data,
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [assessmentTypeQueryKey] });
    },
  });
};

export const useFilterAssessmentType = (params = "") => {
  return useQuery({
    queryKey: [assessmentTypeQueryKey, params],
    queryFn: async (): Promise<IAssessmentTypePagination> => {
      const response = await api.get<IAssessmentTypePagination>(
        `${AssessmentTypeEndPoints.filterAssessmentType}${params}`,
      );
      return response.data;
    },
  });
};

export const useGetAssessmentTypeOptions = () => {
  return useQuery({
    queryKey: [assessmentTypeQueryKey, "options"],
    queryFn: async (): Promise<IAssessmentType[]> => {
      const response = await api.get<IAssessmentTypePagination>(
        `${AssessmentTypeEndPoints.filterAssessmentType}?pageIndex=1&pageSize=10&IsPagination=false`,
      );
      return response.data?.Items ?? [];
    },
  });
};

export const useGetAssessmentTypeById = (id: string) => {
  return useQuery({
    queryKey: [assessmentTypeQueryKey, id],
    queryFn: async (): Promise<IAssessmentType> => {
      const response = await api.get<IAssessmentType>(
        `${AssessmentTypeEndPoints.getAssessmentTypeById}/${id}`,
      );
      return response.data;
    },
    enabled: Boolean(id),
  });
};

export const useEditAssessmentType = () => {
  const queryClient = useQueryClient();

  return useMutation<
    IAssessmentType,
    Error,
    { id: string; data: AssessmentTypeRequest }
  >({
    mutationFn: async ({ id, data }) => {
      const response = await api.patch<IAssessmentType>(
        `${AssessmentTypeEndPoints.updateAssessmentType}/${id}`,
        data,
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [assessmentTypeQueryKey] });
    },
  });
};

export const useRemoveAssessmentType = () => {
  const queryClient = useQueryClient();

  return useMutation<IAssessmentType, Error, string>({
    mutationFn: async (id) => {
      const response = await api.delete<IAssessmentType>(
        `${AssessmentTypeEndPoints.deleteAssessmentType}/${id}`,
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [assessmentTypeQueryKey] });
    },
  });
};
