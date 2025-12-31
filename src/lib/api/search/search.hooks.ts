import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api/client";

export interface SearchResultItem {
  id: number;
  title: string;
  subtitle: string;
  type: "STUDENT" | "COURSE" | "INSTRUCTOR";
  url: string;
}

export interface GlobalSearchResponse {
  students: SearchResultItem[];
  courses: SearchResultItem[];
  instructors: SearchResultItem[];
}

export const useGlobalSearch = (query: string) => {
  return useQuery({
    queryKey: ["globalSearch", query],
    queryFn: async () => {
      if (!query || query.length < 2) return null;
      const { data } = await apiClient.get<GlobalSearchResponse>(
        `/api/search/global?query=${encodeURIComponent(query)}`
      );
      return data;
    },
    enabled: query.length >= 2,
    staleTime: 1000 * 60, 
  });
};