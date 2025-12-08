import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { roomApi } from "./room.api";
import { CreateRoomRequest } from "./room.types";
import { toast } from "sonner";

export const useGetAvailableRooms = (semesterId: number, day: string, periods: string, enabled: boolean) => {
  return useQuery({
    queryKey: ["available-rooms", semesterId, day, periods],
    queryFn: () => roomApi.getAvailableRooms(semesterId, day, periods),
    enabled: enabled && !!day && !!periods && periods.length >= 1,
    staleTime: 1000 * 60,
  });
};

export const useGetAllRooms = () => {
  return useQuery({
    queryKey: ["rooms"],
    queryFn: roomApi.getAllRooms,
  });
};

export const useCreateRoom = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreateRoomRequest) => roomApi.createRoom(data),
    onSuccess: () => {
      toast.success("Room created successfully");
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
      if (onSuccess) onSuccess();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to create room");
    }
  });
};

export const useDeleteRoom = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => roomApi.deleteRoom(id),
    onSuccess: () => {
      toast.success("Room deleted");
      queryClient.invalidateQueries({ queryKey: ["rooms"] });
    },
    onError: (error: any) => {
        toast.error("Failed to delete room");
    }
  });
};