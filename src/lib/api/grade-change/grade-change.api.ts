import apiClient from "@/lib/api/client";

export interface GradeChangeRequestDTO {
  id: number;
  enrollmentId: number;
  studentName: string;
  studentId: string;
  courseCode: string;
  assessmentName: string;
  oldScore: number;
  newScore: number;
  reason: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  instructorName: string;
  createdAt: string;
  handledByName?: string;
  adminComments?: string;
}

export const gradeChangeApi = {
  getPendingRequests: async () => {
    const { data } = await apiClient.get<{ content: GradeChangeRequestDTO[] }>(
      "/api/grades/requests/pending"
    );
    return data.content;
  },

  approveRequest: async (id: number, comment?: string) => {
    const { data } = await apiClient.post<GradeChangeRequestDTO>(
      `/api/grades/requests/${id}/approve`,
      null,
      { params: { comment } }
    );
    return data;
  },

  rejectRequest: async (id: number, comment?: string) => {
    const { data } = await apiClient.post<GradeChangeRequestDTO>(
      `/api/grades/requests/${id}/reject`,
      null,
      { params: { comment } }
    );
    return data;
  },
};
