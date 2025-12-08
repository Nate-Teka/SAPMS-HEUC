export interface Room {
  id: number;
  name: string;
  type: string; 
  capacity?: number; 
}

export interface CreateRoomRequest {
  name: string;
  type: string;
  capacity?: number;
}