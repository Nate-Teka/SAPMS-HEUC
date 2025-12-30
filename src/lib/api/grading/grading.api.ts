import apiClient from "../client";
import { GradingScale, GradingScaleRequest } from "./grading.types";

const BASE_URL = "/api/grading-scales";

export const getGradingScales = async (): Promise<GradingScale[]> => {
  const response = await apiClient.get<GradingScale[]>(BASE_URL);
  return response.data;
};

export const updateGradingScale = async (
  id: number,
  data: GradingScaleRequest
): Promise<GradingScale> => {
  const response = await apiClient.put<GradingScale>(`${BASE_URL}/${id}`, data);
  return response.data;
};