"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import { Label } from "@/components/ui/label";
import { Loader2, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { useGetCurrentSemester } from "@/lib/api/academic-semester/academic-semester.hooks";
import { useQueryClient } from "@tanstack/react-query";

// --- IMPORT YOUR CUSTOM HOOK ---
import { useBulkEnroll } from "@/lib/api/enrollment/enrollement.hooks";

interface BulkEnrollDialogProps {
  sectionId: number;
  sectionName: string;
}

export function BulkEnrollDialog({ sectionId, sectionName }: BulkEnrollDialogProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [selectedSemesterId, setSelectedSemesterId] = React.useState<string>("");
  
  // Data
  const { data: semesters = [], currentSemesterId } = useGetCurrentSemester();
  const queryClient = useQueryClient();

  // Set default semester logic
  React.useEffect(() => {
    if (isOpen && currentSemesterId) {
        setSelectedSemesterId(currentSemesterId.toString());
    }
  }, [isOpen, currentSemesterId]);

  // --- USE YOUR CUSTOM HOOK ---
  const { mutate: enrollSection, isPending } = useBulkEnroll(() => {
      // onSuccess callback defined in your hook handles the toast
      setIsOpen(false);
      // Refresh student lists/stats if needed
      queryClient.invalidateQueries({ queryKey: ["students"] }); 
      queryClient.invalidateQueries({ queryKey: ["enrollments"] });
  });

  const handleEnroll = () => {
    if (!selectedSemesterId) {
        toast.error("Please select a semester");
        return;
    }

    // Call the mutation from your hook
    enrollSection({
        sectionId: sectionId,
        semesterId: Number(selectedSemesterId)
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2 text-blue-600 border-blue-200 hover:bg-blue-50">
            <UserPlus className="h-4 w-4" /> Enroll
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Bulk Enroll Section</DialogTitle>
          <DialogDescription>
            Enroll all students in <strong>{sectionName}</strong> into their scheduled courses.
            This will also activate any pending students.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="flex flex-col gap-2">
            <Label>Academic Semester</Label>
            <Select value={selectedSemesterId} onValueChange={setSelectedSemesterId}>
                <SelectTrigger>
                    <SelectValue placeholder="Select Semester" />
                </SelectTrigger>
                <SelectContent>
                    {semesters.map((s) => (
                        <SelectItem key={s.id} value={s.id.toString()}>
                            {s.name} {s.isCurrent && "(Current)"}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
          <Button onClick={handleEnroll} disabled={isPending || !selectedSemesterId}>
            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {isPending ? "Enrolling..." : "Start Enrollment"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}