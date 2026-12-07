import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/utils/instance";
import { IPaginationResponse } from "@/types/IPaginationResponse";
import {
  IAllExamSession,
  IExamSession,
  IHall,
  IHallResponses,
  ISeatPlanning,
  ISeatPlanningRequest,
  IStudentSeatResponses,
} from "../types/IExamSession";
const ExamSessionEndPoints = {
  getAllExamSessions: "/api/Academics/all-ExamSessions",
  createExamSessions: "/api/Academics/AddExamSession",
  filterExamSessionByDate: "/api/Academics/FilterExamSession",
  getClassByExamSession: "/api/Academics/ClassByExamSession",
  generateSeatPlanning: "/api/Academics/GenerateSeatPlanning",
};

const queryKey = "ExamSessions";
const classByExamSessionQueryKey = "ClassByExamSession";
const filterExamSessionQueryKey = "filteredExamSession";
type ApiHallSeatResponse = Omit<IHallResponses, "studentSeatResponses"> & {
  studentSeatResponses?: IStudentSeatResponses[] | null;
  StudentSeatResponses?: IStudentSeatResponses[] | null;
};
type ApiSeatPlanningResponse = {
  examSessionId?: string;
  exemSessionId?: string;
  totalStudents?: string | number;
  TotalStudents?: string | number;
  hallSeatResponses?: ApiHallSeatResponse[] | null;
};
type ExamSessionRequest = {
  id?: string;
  name: string;
  examDate: Date;
  examHallDTOs: IHall[];
};

export const useAddExamSession = () => {
  const queryClient = useQueryClient();
  return useMutation<IExamSession, Error, ExamSessionRequest>({
    mutationFn: async (data: ExamSessionRequest): Promise<IExamSession> => {
      console.log("Add ExamSession", data);
      const response = await api.post(
        ExamSessionEndPoints.createExamSessions,
        data
      );

      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [queryKey] });
      queryClient.invalidateQueries({
        queryKey: [filterExamSessionQueryKey],
      });
    },
    onError: (error) => {
      console.error("Error adding ExamSession:", error);
    },
  });
};

export const useGetAllExamSessions = (params?: string) => {
  return useQuery({
    queryKey: [queryKey, params],
    queryFn: async () => {
      const url = params
        ? `${ExamSessionEndPoints.getAllExamSessions}${params}`
        : `${ExamSessionEndPoints.getAllExamSessions}`;
      const response = await api.get<IPaginationResponse<IExamSession>>(url);
      return (
        response.data ?? {
          data: [],
          PageIndex: 0,
          isPagination: 1,
          pageSize: 10,
        }
      );
    },
  });
};

export const useFilterExamSessionByDate = (params?: string) => {
  return useQuery({
    queryKey: [filterExamSessionQueryKey, params, queryKey],
    queryFn: async () => {
      const url = params
        ? `${ExamSessionEndPoints.filterExamSessionByDate}${params}`
        : ExamSessionEndPoints.filterExamSessionByDate;
      const response = await api.get<IPaginationResponse<IAllExamSession>>(url);
      return response.data;
    },
    staleTime: 0,
    retry: false,
  });
};

export const useGenerateSeatPlanning = () => {
  const queryClient = useQueryClient();
  return useMutation<ISeatPlanning, Error, ISeatPlanningRequest>({
    mutationFn: async (data: ISeatPlanningRequest): Promise<ISeatPlanning> => {
      if (
        !data.examSessionId?.trim() ||
        !Array.isArray(data.classIds) ||
        data.classIds.length === 0 ||
        data.classIds.some(
          (classId) => typeof classId !== "string" || !classId.trim()
        )
      ) {
        throw new Error("Exam session and at least one valid class are required.");
      }

      const response = await api.post<ApiSeatPlanningResponse>(
        ExamSessionEndPoints.generateSeatPlanning,
        data
      );
      const result = response.data;
      const examSessionId = result.examSessionId ?? result.exemSessionId;
      const totalStudents = result.totalStudents ?? result.TotalStudents;

      if (
        !examSessionId ||
        totalStudents == null ||
        !Array.isArray(result.hallSeatResponses)
      ) {
        throw new Error("The API returned an invalid seat-planning response.");
      }

      return {
        examSessionId,
        totalStudents: String(totalStudents),
        hallSeatResponses: result.hallSeatResponses.map((hall) => ({
          ...hall,
          studentSeatResponses: Array.isArray(hall.StudentSeatResponses)
            ? hall.StudentSeatResponses
            : Array.isArray(hall.studentSeatResponses)
              ? hall.studentSeatResponses
              : [],
        })),
      };
    },
    onSuccess: async (_result, request) => {
      await queryClient.invalidateQueries({
        queryKey: [classByExamSessionQueryKey, request.examSessionId],
      });
    },
    onError: (error) => {
      console.error("Error generating seat planning:", error);
    },
  });
};

export const useGetClassByExamSessionId = (ExamSessionId: string) => {
  return useQuery({
    queryKey: [classByExamSessionQueryKey, ExamSessionId],
    queryFn: async (): Promise<IPaginationResponse<ISeatPlanningRequest>> => {
      if (!ExamSessionId) {
        throw new Error("Id is required to get a Exam");
      }
      const response = await api.get<IPaginationResponse<ISeatPlanningRequest>>(
        `${ExamSessionEndPoints.getClassByExamSession}?ExamSessionId=${ExamSessionId}`
      );
      return response.data;
    },
    enabled: !!ExamSessionId,
    staleTime: 0,
    retry: false,
  });
};
