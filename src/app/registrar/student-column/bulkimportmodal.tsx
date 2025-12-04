"use client";

import * as React from "react";
import { useDropzone } from "react-dropzone";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useBulkImportStudents } from "@/lib/api/student/student.hooks";
import { InfoIcon, UploadCloud } from "lucide-react";
import Link from "next/link";

interface BulkImportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BulkImportModal: React.FC<BulkImportModalProps> = ({
  isOpen,
  onClose,
}) => {
  const [file, setFile] = React.useState<File | null>(null);
  const { mutate: bulkImport, isPending } = useBulkImportStudents();

  const onDrop = React.useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [
        ".xlsx",
      ],
    },
    multiple: false,
  });

  const handleSubmit = () => {
    if (file) {
      bulkImport(file, {
        onSuccess: () => {
          setFile(null);
          onClose();
        },
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[850px] space-y-4">
        <DialogHeader>
          <DialogTitle>Bulk Import Students (Option D)</DialogTitle>
          <DialogDescription>
            Upload an Excel (.xlsx) file to register multiple students at once.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-lg border bg-muted/40 p-4 text-sm space-y-3">
          <div className="flex items-center gap-2 font-medium">
            <InfoIcon className="h-4 w-4" />
            Required columns (keep the header row)
          </div>
          <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-1 marker:text-primary list-disc pl-5">
            <li><strong>Student ID</strong> – text (e.g., RCS/001/24)</li>
            <li><strong>First / Middle / Last Name</strong> – middle optional</li>
            <li><strong>Email</strong> – unique, valid format</li>
            <li><strong>Department ID</strong> <em>or</em> <strong>Name</strong></li>
            <li><strong>Program ID</strong> <em>or</em> <strong>Name</strong></li>
            <li><strong>Year Level</strong> – integer ≥ 1</li>
            <li><strong>Section ID</strong> <em>or</em> <strong>Name</strong></li>
          </ul>
          <p className="text-muted-foreground">
            Provide either the numeric ID or the exact name for departments/programs/sections.
            IDs take priority if both are filled. Errors will cite the row number if a lookup fails.
          </p>
          <p className="text-muted-foreground">
            Need a starting point?{" "}
            <a
              href="/templates/student-bulk-template.xlsx"
              download
              className="text-primary underline"
            >
              Download the Excel template
            </a>{" "}
            – includes reference sheets so you can copy IDs or names directly.
          </p>
        </div>

        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-10 flex flex-col items-center justify-center text-center cursor-pointer transition-colors ${
            isDragActive
              ? "border-primary bg-primary/10"
              : "border-border hover:border-primary/50"
          }`}
        >
          <input {...getInputProps()} />
          <UploadCloud className="h-10 w-10 text-muted-foreground" />
          {file ? (
            <p className="mt-2 font-medium">{file.name}</p>
          ) : isDragActive ? (
            <p className="mt-2">Drop the file here...</p>
          ) : (
            <p className="mt-2 text-muted-foreground">
              Drag & drop .xlsx file here, or click to select
            </p>
          )}
        </div>

        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={isPending}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!file || isPending}>
            {isPending ? "Importing..." : "Start Import"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};