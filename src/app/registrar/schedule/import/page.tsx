"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { UploadCloud, Loader2, FileX2 } from "lucide-react";
import { useImportSchedule } from "@/lib/api/registrar/registrar.hooks";
import { cn } from "@/lib/utils";
import { toast } from "sonner"; 

export default function ImportSchedulePage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const { mutate: importFile, isPending: isLoading } = useImportSchedule();

  const handleFile = (file: File | undefined) => {
    if (!file) {
      setSelectedFile(null);
      return;
    }

    if (
      file.type !==
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    ) {
    
      toast.error("Invalid File Type", {
        description: "Please upload an Excel file (.xlsx).",
      });
      setSelectedFile(null);
    } else {
      setSelectedFile(file);
    }
  };

  // (All other handlers: handleFileChange, handleDragOver, etc. stay the same)
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleFile(event.target.files?.[0]);
  };
  const handleDragOver = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(true);
  };
  const handleDragLeave = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };
  const handleDrop = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(false);
    handleFile(event.dataTransfer.files?.[0]);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedFile) {
      // 3. ADD NO FILE TOAST
      toast.error("No File Selected", {
        description: "Please select a file to upload.",
      });
      return;
    }

    // The hook will handle success/error toasts automatically
    importFile(selectedFile, {
      onSuccess: () => {
        setSelectedFile(null);
      },
    });
  };

  return (
    // (Your layout code is the same)
    <div className="flex-1 flex items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-lg">
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold tracking-tight">
              Import Semester Schedule
            </CardTitle>
            <CardDescription>
              Drag and drop the .xlsx file or click to upload.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* The form is identical to before */}
            <form onSubmit={handleSubmit} className="space-y-6">
              <Label
                htmlFor="file-upload"
                className={cn(
                  "flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-card hover:bg-muted/50",
                  isDragging ? "border-primary" : "border-border"
                )}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <UploadCloud
                    className={cn(
                      "w-10 h-10 mb-3 text-muted-foreground",
                      isDragging && "text-primary"
                    )}
                  />
                  <p className="mb-2 text-sm text-muted-foreground">
                    <span className="font-semibold">Click to upload</span> or
                    drag and drop
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Excel file (.xlsx)
                  </p>
                </div>
              </Label>

              <Input
                id="file-upload"
                type="file"
                accept=".xlsx, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                onChange={handleFileChange}
                disabled={isLoading}
                className="hidden"
              />

              {selectedFile && (
                <div className="flex items-center justify-between p-3 border rounded-lg bg-muted/50">
                  <span className="text-sm font-medium truncate">
                    {selectedFile.name}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setSelectedFile(null)}
                    disabled={isLoading}
                  >
                    <FileX2 className="w-4 h-4" />
                  </Button>
                </div>
              )}

              <Button
                type="submit"
                disabled={isLoading || !selectedFile}
                className="w-full"
              >
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <UploadCloud className="mr-2 h-4 w-4" />
                )}
                {isLoading ? "Uploading..." : "Upload and Process File"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}