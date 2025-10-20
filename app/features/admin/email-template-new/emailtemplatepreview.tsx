import React from "react";
import { Eye, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/ui/components/dialog";
import { Button } from "@/ui/components/button";
import { Badge } from "@/ui/components/badge";
import { formatDate } from "@/core/utils/date-fmt";
import type { EmailTemplateListItem } from "@/domain/common/models/email-template-list-item";

interface EmailTemplatePreviewProps {
  template: EmailTemplateListItem | null;
  open: boolean;
  onClose: () => void;
}

/**
 * Displays a modal preview of an email template with rendered HTML body.
 */
export const EmailTemplatePreview: React.FC<EmailTemplatePreviewProps> = ({ template, open, onClose }) => {
  if (!template) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader className="flex justify-between items-center border-b pb-2">
          <div>
            <DialogTitle className="text-lg font-semibold flex items-center gap-2">
              <Eye className="w-5 h-5 text-blue-600" />
              Email Preview — {template.subject}
            </DialogTitle>
            <div className="text-sm text-muted-foreground mt-1">
              <span>{template.useCase.label}</span> •{" "}
              <span>Last updated {formatDate(template.updatedAt)}</span> •{" "}
              <span>by {template.updatedBy}</span>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-auto bg-gray-50 p-6 rounded-md shadow-inner mt-2 border">
          <div className="mb-4 flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              <strong>Status: </strong>
              <Badge variant={template.status.value === "active" ? "default" : "secondary"}>
                {template.status.label}
              </Badge>
            </div>
          </div>

          <div className="bg-white border rounded-lg p-6 shadow-sm">
            <div className="text-lg font-semibold mb-4">{template.subject}</div>
            <div
              className="prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: template.body }}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
