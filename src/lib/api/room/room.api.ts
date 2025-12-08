import apiClient from "../client";
import API_CONFIG from "../config";
import { Room, CreateRoomRequest } from "./room.types";

const { COURSE_OFFERINGS, ROOMS } = API_CONFIG.ENDPOINTS;

export const roomApi = {
  
  getAvailableRooms: async (semesterId: number, day: string, periods: string): Promise<Room[]> => {
    if (!semesterId || !day || !periods) return [];
    
    const response = await apiClient.get<Room[]>(`${COURSE_OFFERINGS}/available-rooms`, {
      params: { semesterId, day, periods },
    });
    return response.data;
  },

  getAllRooms: async (): Promise<Room[]> => {
    const response = await apiClient.get<Room[]>(ROOMS);
    return response.data;
  },

  createRoom: async (data: CreateRoomRequest): Promise<Room> => {
    const response = await apiClient.post<Room>(ROOMS, data);
    return response.data;
  },

  deleteRoom: async (id: number): Promise<void> => {
    await apiClient.delete(`${ROOMS}/${id}`);
  }
};