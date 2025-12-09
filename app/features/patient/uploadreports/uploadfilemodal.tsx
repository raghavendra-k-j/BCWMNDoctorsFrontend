// src/pages/upload-file/UploadFileModal.tsx
import React, { useState } from "react";
import { observer } from "mobx-react-lite";
import { UploadFileStore } from "./store";
import { UploadFileContext } from "./context";

import { Button } from "@/ui/components/button/button";
import { Input } from "@/ui/components/input";
import { Textarea } from "@/ui/components/textarea";
import { Label } from "@/ui/components/label";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/ui/components/select";

import {
  ActionDialog,
  ActionDialogBody,
  ActionDialogCloseButton,
  ActionDialogContent,
  ActionDialogFooter,
  ActionDialogHeader,
  ActionDialogTitle
} from "@/ui/components/dialog/action-dialog";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { Check, X, Upload } from "lucide-react";
import { toast } from "@/ui/components/toast";
import {
  buildReportUploadPayload,
  uploadReports,
} from "@/domain/patients/reports_upload/services/services";

const MAX_MODAL_FILE_SIZE = 10 * 1024 * 1024; // 10MB for modal

const reportTypeOptions = [
  { value: "test", label: "Test Report" },
  { value: "scan", label: "Scan Report" },
  { value: "blood", label: "Blood Test" },
  { value: "xray", label: "X-Ray" },
  { value: "ct", label: "CT Scan" },
  { value: "mri", label: "MRI" },
  { value: "ultrasound", label: "Ultrasound" },
  { value: "other", label: "Other" },
];

interface UploadFileModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: () => void;
}

export const UploadFileModal: React.FC<UploadFileModalProps> = observer(({
  isOpen,
  onOpenChange,
  onSave
}) => {
  const store = React.useContext(UploadFileContext)!;
  
  // Modal states
  const [modalReportType, setModalReportType] = useState("");
  const [modalFile, setModalFile] = useState<File | null>(null);
  const [modalDateOfTest, setModalDateOfTest] = useState("");
  const [modalFacilityName, setModalFacilityName] = useState("");
  const [modalDescription, setModalDescription] = useState("");
  const [showCancelWarning, setShowCancelWarning] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const hasUnsavedChanges = 
    modalReportType !== "" || 
    modalFile !== null || 
    modalDateOfTest !== "" ||
    modalFacilityName !== "" ||
    modalDescription !== "";

  const isFormValid = !!modalFile && !!modalReportType && !!modalDateOfTest;

  const handleCloseModal = () => {
    if (hasUnsavedChanges) {
      setShowCancelWarning(true);
    } else {
      resetModalFields();
      onOpenChange(false);
    }
  };

  const resetModalFields = () => {
    setModalReportType("");
    setModalFile(null);
    setModalDateOfTest("");
    setModalFacilityName("");
    setModalDescription("");
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;

    // Validation
    const allowed = [
      "application/pdf",
      "image/jpeg",
      "image/png",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!allowed.includes(file.type) && !file.name.match(/\.(pdf|jpe?g|png|docx?|txt)$/i)) {
      toast.error("Allowed file types: PDF, JPG, PNG, DOC, DOCX");
      return;
    }

    if (file.size === 0) {
      toast.error("File is empty");
      return;
    }

    if (file.size > MAX_MODAL_FILE_SIZE) {
      toast.error("File exceeds 10 MB");
      return;
    }

    setModalFile(file);
  };

  const handleSaveReport = async () => {
    if (!isFormValid) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (!store.appointment) {
      toast.error("Appointment details missing.");
      return;
    }

    if (!modalFile) {
      toast.error("Please select a file");
      return;
    }

    setIsSaving(true);
    
    try {
      // Get the label for display
      const reportTypeLabel = reportTypeOptions.find(opt => opt.value === modalReportType)?.label || modalReportType;

      // Create temporary row for upload
      const tempRow = {
        id: Date.now(),
        reportType: modalReportType,
        files: [modalFile]
      };

      // Build payload and upload
      const payload = buildReportUploadPayload(Number(store.appointment.apptId), [tempRow]);
      const result = await uploadReports(payload);

      if (result.status === "success") {
        // Add the report to store only after successful upload
        store.addReport({
          id: Date.now(),
          reportType: modalReportType,
          reportTypeLabel: reportTypeLabel,
          files: [modalFile],
          dateOfTest: modalDateOfTest,
          facilityName: modalFacilityName,
          description: modalDescription,
        });

        toast.success("Report uploaded successfully");
        resetModalFields();
        onOpenChange(false);
      } else {
        toast.error(result.message || "Failed to upload report");
      }
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("Failed to upload report");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDiscardChanges = () => {
    setShowCancelWarning(false);
    resetModalFields();
    onOpenChange(false);
  };

  const handleStayInModal = () => {
    setShowCancelWarning(false);
  };

  return (
    <>
      <ActionDialog
        open={isOpen}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            handleCloseModal();
          }
        }}
      >
        <ActionDialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <ActionDialogHeader>
            <ActionDialogTitle>Add New Report</ActionDialogTitle>
           
          </ActionDialogHeader>

          <ActionDialogBody className="p-6">
  <div className="grid grid-cols-2 gap-6">

    {/* Report Type */}
    <div className="space-y-2">
      <Label htmlFor="reportType" className="text-gray-700 font-medium">
        Report Type <span className="text-red-500">*</span>
      </Label>
      <Select
        value={modalReportType}
        onValueChange={setModalReportType}
        disabled={isSaving}
      >
        <SelectTrigger id="reportType">
          <SelectValue placeholder="Select report type" />
        </SelectTrigger>
        <SelectContent>
          {reportTypeOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>

    {/* Date of Test */}
    <div className="space-y-2">
      <Label htmlFor="dateOfTest" className="text-gray-700 font-medium">
        Date of Test <span className="text-red-500">*</span>
      </Label>
      <Input
        type="date"
        id="dateOfTest"
        value={modalDateOfTest}
        onChange={(e) => setModalDateOfTest(e.target.value)}
        disabled={isSaving}
      />
    </div>

    {/* Facility Name */}
    <div className="space-y-2">
      <Label htmlFor="facilityName" className="text-gray-700 font-medium">
        Facility Name (Hospital/Lab)
      </Label>
      <Input
        id="facilityName"
        placeholder="e.g., City General Hospital"
        value={modalFacilityName}
        onChange={(e) => setModalFacilityName(e.target.value)}
        disabled={isSaving}
      />
    </div>

    {/* Placeholder to align layout if needed */}
    <div></div>

    {/* File Upload - full width */}
    <div className="col-span-2 space-y-2">
      <Label htmlFor="file" className="text-gray-700 font-medium">
        File <span className="text-red-500">*</span>
      </Label>

      <div
        className={`relative border-2 border-dashed rounded-xl p-6 text-center transition-colors ${
          modalFile
            ? "border-green-300 bg-green-50"
            : "border-gray-300 hover:border-blue-300 hover:bg-blue-50/30"
        }`}
      >
        <input
          type="file"
          id="file"
          accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
          onChange={handleFileChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={isSaving}
        />

        {modalFile ? (
          <div className="flex items-center justify-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <Check className="h-5 w-5 text-green-600" />
            </div>
            <div className="text-left flex-1 min-w-0">
              <p className="font-medium text-gray-900 text-sm truncate">
                {modalFile.name}
              </p>
              <p className="text-xs text-gray-500">
                {(modalFile.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                setModalFile(null);
              }}
              disabled={isSaving}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <>
            <Upload className="h-10 w-10 mx-auto mb-3 text-gray-400" />
            <p className="text-gray-900 font-medium">Click to select file</p>
            <p className="text-sm text-gray-500 mt-1">
              PDF, JPG, PNG, DOC (max 10MB)
            </p>
          </>
        )}
      </div>
    </div>

    {/* Description - full width */}
    <div className="col-span-2 space-y-2">
      <Label htmlFor="description" className="text-gray-700 font-medium">
        Description
      </Label>
      <Textarea
        id="description"
        placeholder="Briefly describe the purpose of this test or any relevant notes..."
        value={modalDescription}
        onChange={(e) => setModalDescription(e.target.value)}
        rows={3}
        disabled={isSaving}
        className="resize-none"
      />
    </div>
  </div>
</ActionDialogBody>


          <ActionDialogFooter>
            <Button
              variant="outline"
              onClick={handleCloseModal}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button
              variant="default"
              onClick={handleSaveReport}
              disabled={!isFormValid || isSaving}
            >
              {isSaving ? "Uploading..." : "Upload Report"}
            </Button>
          </ActionDialogFooter>
        </ActionDialogContent>
      </ActionDialog>

      {/* Warning Dialog for Unsaved Changes */}
      <ConfirmationDialog
        open={showCancelWarning}
        onOpenChange={setShowCancelWarning}
        title="Unsaved Changes"
        description="You have unsaved changes in the form. Are you sure you want to discard them?"
        confirmLabel="Discard Changes"
        cancelLabel="Stay on Page"
        onConfirm={handleDiscardChanges}
        onCancel={handleStayInModal}
        variant="destructive"
      />
    </>
  );
});