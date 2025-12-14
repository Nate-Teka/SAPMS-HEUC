"use client";

import React, { useState } from "react";
import {
  useGetPendingRequests,
  useApproveGradeChange,
  useRejectGradeChange,
} from "@/lib/api/grade-change/grade-change.hooks";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import {
  Loader2,
  CheckCircle2,
  XCircle,
  ArrowRight,
  User,
  AlertCircle,
} from "lucide-react";
import { format } from "date-fns";

export default function GradeRequestsPage() {
  const { data: requests, isLoading } = useGetPendingRequests();
  const { mutate: approve, isPending: isApproving } = useApproveGradeChange();
  const { mutate: reject, isPending: isRejecting } = useRejectGradeChange();

  const [selectedRequest, setSelectedRequest] = useState<number | null>(null);
  const [rejectComment, setRejectComment] = useState("");
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);

  const handleApprove = (id: number) => {
    if (
      confirm(
        "Are you sure you want to approve this grade change? This will update the student's transcript immediately."
      )
    ) {
      approve({ id });
    }
  };

  const openRejectDialog = (id: number) => {
    setSelectedRequest(id);
    setRejectComment("");
    setIsRejectDialogOpen(true);
  };

  const handleRejectConfirm = () => {
    if (selectedRequest) {
      reject({ id: selectedRequest, comment: rejectComment });
      setIsRejectDialogOpen(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col p-6 space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Grade Change Requests
        </h1>
        <p className="text-muted-foreground">
          Review and process grade correction requests from instructors.
        </p>
      </div>

      {requests?.length === 0 ? (
        <Card className="flex flex-col items-center justify-center py-16 border-dashed bg-muted/10">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mb-4 opacity-50" />
          <h3 className="text-lg font-medium">All caught up!</h3>
          <p className="text-muted-foreground text-sm">
            No pending requests at the moment.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4">
          {requests?.map((req) => (
            <Card
              key={req.id}
              className="overflow-hidden border-l-4 border-l-amber-500"
            >
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row gap-6 justify-between">
                  <div className="space-y-4 flex-1">
                    <div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                        <User className="h-3.5 w-3.5" />
                        <span>
                          Requested by{" "}
                          <span className="font-semibold text-foreground">
                            {req.instructorName}
                          </span>
                        </span>
                        <span>•</span>
                        <span>
                          {format(new Date(req.createdAt), "MMM d, yyyy")}
                        </span>
                      </div>
                      <h3 className="font-bold text-lg flex items-center gap-2">
                        {req.studentName}
                        <Badge
                          variant="outline"
                          className="font-mono font-normal text-xs"
                        >
                          {req.studentId}
                        </Badge>
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {req.courseCode} • {req.assessmentName}
                      </p>
                    </div>

                    <div className="bg-muted/30 p-3 rounded-md text-sm border">
                      <span className="font-semibold block mb-1 text-xs uppercase tracking-wider text-muted-foreground">
                        Reason provided:
                      </span>
                      "{req.reason}"
                    </div>
                  </div>

                  <div className="flex flex-col items-center justify-center min-w-[200px] gap-2 border-y md:border-y-0 md:border-x px-4 py-4 md:py-0 bg-muted/5">
                    <div className="flex items-center gap-4 text-xl">
                      <div className="text-center">
                        <span className="block text-xs text-muted-foreground uppercase tracking-wider font-semibold">
                          Old
                        </span>
                        <span className="font-mono text-muted-foreground line-through decoration-red-400 decoration-2">
                          {req.oldScore}
                        </span>
                      </div>
                      <ArrowRight className="h-5 w-5 text-muted-foreground/50" />
                      <div className="text-center">
                        <span className="block text-xs text-muted-foreground uppercase tracking-wider font-semibold">
                          New
                        </span>
                        <span className="font-mono font-bold text-emerald-600 text-2xl">
                          {req.newScore}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col justify-center gap-3 min-w-[140px]">
                    <Button
                      className="bg-emerald-600 hover:bg-emerald-700 text-white w-full gap-2"
                      onClick={() => handleApprove(req.id)}
                      disabled={isApproving || isRejecting}
                    >
                      {isApproving && selectedRequest === req.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4" />
                      )}
                      Approve
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full gap-2 hover:bg-red-50 hover:text-red-600 hover:border-red-200"
                      onClick={() => openRejectDialog(req.id)}
                      disabled={isApproving || isRejecting}
                    >
                      <XCircle className="h-4 w-4" />
                      Reject
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Request</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this grade change. The
              instructor will see this note.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            placeholder="e.g. Insufficient evidence provided..."
            value={rejectComment}
            onChange={(e) => setRejectComment(e.target.value)}
            className="min-h-[100px]"
          />
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsRejectDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleRejectConfirm}
              disabled={!rejectComment.trim()}
            >
              Confirm Rejection
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
