"use client";

import * as React from "react";
import { useForm, Controller } from "react-hook-form";
import {
  Building,
  Plus,
  Trash2,
  Search,
  School,
  Microscope,
  Loader2,
  Scroll,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Toaster } from "sonner";

import {
  useGetAllRooms,
  useCreateRoom,
  useDeleteRoom,
} from "@/lib/api/room/room.hooks";
import { CreateRoomRequest } from "@/lib/api/room/room.types";

export default function RoomManagementPage() {
  const [searchTerm, setSearchTerm] = React.useState("");
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);
  const { data: rooms, isLoading } = useGetAllRooms();
  const { mutate: deleteRoom } = useDeleteRoom();

  const filteredRooms =
    rooms?.filter((room) =>
      room.name.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

  return (
    <ScrollArea className="h-[calc(100vh-64px)] w-full">
    <div className="flex flex-col p-4 space-y-6 animate-in fade-in duration-500">
      <Toaster position="top-center" richColors />

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Room Management
          </h1>
          <p className="text-sm text-muted-foreground">
            Define classrooms, labs, and lecture halls.
          </p>
        </div>

        <CreateRoomDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} />
      </div>

      <Card className="border shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex justify-between gap-14 mt-3 items-center">
            <CardTitle className="text-base font-medium">Facilities</CardTitle>
            <div className="relative w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search rooms..."
                className="pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex justify-center p-8">
              <Loader2 className="animate-spin" />
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="pl-6">Room Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-right pr-6">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRooms.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={3}
                      className="text-center py-8 text-muted-foreground"
                    >
                      No rooms found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredRooms.map((room) => (
                    <TableRow key={room.id}>
                      <TableCell className="pl-6 font-medium">
                        {room.name}
                      </TableCell>
                      <TableCell>
                        <RoomTypeBadge type={room.type} />
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="hover:text-red-600"
                          onClick={() => deleteRoom(room.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
    </ScrollArea>
  );
}

function RoomTypeBadge({ type }: { type: string }) {
  let icon = School;
  let colorClass = "bg-slate-100 text-slate-700 border-slate-200";
  let label = "Classroom";

  if (type === "LABORATORY") {
    icon = Microscope;
    colorClass = "bg-purple-50 text-purple-700 border-purple-200";
    label = "Laboratory";
  } else if (type === "LECTURE_HALL") {
    icon = Building;
    colorClass = "bg-amber-50 text-amber-700 border-amber-200";
    label = "Lecture Hall";
  }

  const Icon = icon;

  return (
    <Badge variant="outline" className={`gap-1.5 font-normal ${colorClass}`}>
      <Icon className="h-3 w-3" />
      {label}
    </Badge>
  );
}

function CreateRoomDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { register, control, handleSubmit, reset } =
    useForm<CreateRoomRequest>();
  const { mutate: createRoom, isPending } = useCreateRoom(() => {
    onOpenChange(false);
    reset();
  });

  const onSubmit = (data: CreateRoomRequest) => {
    createRoom({ ...data, capacity: 0 });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" /> Add Room
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New Room</DialogTitle>
          <DialogDescription>
            Enter the details for the new facility.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label>Room Name / Number</Label>
            <Input
              {...register("name", { required: true })}
              placeholder="e.g. B-201"
            />
          </div>

          <div className="space-y-2">
            <Label>Type</Label>
            <Controller
              control={control}
              name="type"
              defaultValue="CLASSROOM"
              render={({ field }) => (
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CLASSROOM">Classroom</SelectItem>
                    <SelectItem value="LABORATORY">Laboratory</SelectItem>
                    <SelectItem value="LECTURE_HALL">Lecture Hall</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Room
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
