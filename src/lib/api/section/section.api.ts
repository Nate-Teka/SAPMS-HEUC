import apiClient from "@/lib/api/client";
import API_CONFIG from "@/lib/api/config";
import {
  SectionRequest,
  UpdateSectionRequest,
  SectionResponse,
} from "./section.types";

const { SECTIONS } = API_CONFIG.ENDPOINTS;

export const sectionApi = {
  list: async () => {
    const response = await apiClient.get<SectionResponse[]>(SECTIONS);
    return response.data;
  },

  getById: async (id: number) => {
    const response = await apiClient.get<SectionResponse>(`${SECTIONS}/${id}`);
    return response.data;
  },

  create: async (payload: SectionRequest) => {
    const response = await apiClient.post<SectionResponse>(SECTIONS, payload);
    return response.data;
  },

  update: async (id: number, payload: UpdateSectionRequest) => {
    const response = await apiClient.put<SectionResponse>(
      `${SECTIONS}/${id}`,
      payload
    );
    return response.data;
  },

  remove: async (id: number) => {
    await apiClient.delete(`${SECTIONS}/${id}`);
  },
};