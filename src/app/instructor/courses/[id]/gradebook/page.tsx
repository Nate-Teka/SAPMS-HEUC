"use client";

import GradebookPage from "@/components/domain/gradebook/Gradebook";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function InstructorGradebookPage() {
  return (
    <ScrollArea className="h-[calc(100vh-64px)] w-full">
      <GradebookPage />
    </ScrollArea>
  );
}
