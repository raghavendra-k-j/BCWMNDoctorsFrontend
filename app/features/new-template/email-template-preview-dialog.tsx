import React from "react";
import { Eye, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/ui/components/dialog";
import { Button } from "@/ui/components/button";
import { Badge } from "@/ui/components/badge";

interface EmailTemplatePreviewDialogProps {
  open: boolean;
  onClose: () => void;
  useCase: string;
  status: string;
  subject: string;
  body: string;
}

export const EmailTemplatePreviewDialog: React.FC<EmailTemplatePreviewDialogProps> = ({
  open,
  onClose,
  useCase,
  status,
  subject,
  body,
}) => {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader className="flex justify-between items-center border-b pb-2">
          <div>
            <DialogTitle className="text-lg font-semibold flex items-center gap-2">
              <Eye className="w-5 h-5 text-blue-600" />
              Email Preview — {subject || "Untitled Template"}
            </DialogTitle>
            <div className="text-sm text-muted-foreground mt-1">
              <span>{useCase || "No use case selected"}</span> •{" "}
              <span>Status: {status || "Not set"}</span>
            </div>
          </div>
         
        </DialogHeader>

        <div className="flex-1 overflow-auto bg-gray-50 p-6 rounded-md shadow-inner mt-2 border">
          <div className="mb-4 flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              <strong>Status: </strong>
              <Badge variant={status === "active" ? "default" : "secondary"}>
                {status || "Not set"}
              </Badge>
            </div>
          </div>

          <div className="bg-white border rounded-lg p-6 shadow-sm">
            <div className="text-lg font-semibold mb-4">{subject || "No subject"}</div>
            <div
              className="prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{ 
                __html: body || "<p>No content available</p>" 
              }}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};