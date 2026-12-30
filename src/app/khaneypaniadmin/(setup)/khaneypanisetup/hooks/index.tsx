import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/utils/instance";

export interface PreviousReadingDisplaySetting {
  schoolId: string;
  isPreviousReadingDisplay: boolean;
}

const endpoint = "/api/KhaneyPaniSetUp";

export const useGetPreviousReadingDisplay = (schoolId: string) =>
  useQuery({
    queryKey: ["previous-reading-display", schoolId],
    queryFn: async (): Promise<PreviousReadingDisplaySetting> => {
      const response = await api.get<PreviousReadingDisplaySetting>(
        `${endpoint}/PreviouslyReadingDisplayById/${encodeURIComponent(schoolId)}`,
      );
      return response.data;
    },
    enabled: Boolean(schoolId),
    retry: false,
  });

export const useUpdatePreviousReadingDisplay = () => {
  const queryClient = useQueryClient();

  return useMutation<
    PreviousReadingDisplaySetting,
    Error,
    { schoolId: string; isPreviousReadingDisplay: boolean }
  >({
    mutationFn: async ({ schoolId, isPreviousReadingDisplay }) => {
      const response = await api.patch<PreviousReadingDisplaySetting>(
        `${endpoint}/UpdatePreviouslyReadingDisplay/${encodeURIComponent(schoolId)}`,
        { schoolId, isPreviousReadingDisplay },
      );
      return response.data;
    },
    onSuccess: (_response, variables) => {
      queryClient.setQueryData<PreviousReadingDisplaySetting>(
        ["previous-reading-display", variables.schoolId],
        variables,
      );
    },
  });
};
