import apiClient from "../client";

export const roleApi = {
  getRoles: async () => {
    const response = await apiClient.get("/roles");
    return response.data as Array<{ id: number; name: string }>;
  },

  createRole: async (name: string) => {
    const response = await apiClient.post("/roles", { name });
    return response.data;
  },

  deleteRole: async (id: number) => {
    const response = await apiClient.delete(`/roles/${id}`);
    return response.data;
  },
};
