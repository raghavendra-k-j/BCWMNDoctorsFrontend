// src/pages/upload-file/UploadFileModal.tsx
import React, { useState, useEffect } from "react";
import { observer } from "mobx-react-lite";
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
  ActionDialogTitle,
} from "@/ui/components/dialog/action-dialog";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { Check, X, Upload } from "lucide-react";
import { toast } from "@/ui/components/toast";
import { uploadReportComplete } from "@/domain/patients/reports_upload/services/services";

const MAX_MODAL_FILE_SIZE = 10 * 1024 * 1024;

const reportTypeOptions = [
  { value: "test", label: "Test Report" },
  { value: "scan", label: "Scan Report" },
  { value: "other", label: "Other" },
];

interface UploadFileModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: () => void;
}

export const UploadFileModal: React.FC<UploadFileModalProps> = observer(
  ({ isOpen, onOpenChange, onSave }) => {
    const store = React.useContext(UploadFileContext)!;

    const [modalReportType, setModalReportType] = useState("");
    const [modalFile, setModalFile] = useState<File | null>(null);
    const [modalDateOfTest, setModalDateOfTest] = useState("");
    const [modalFacilityName, setModalFacilityName] = useState("");
    const [modalDescription, setModalDescription] = useState("");
    const [modalTestSource, setModalTestSource] = useState<
      "internal" | "external" | ""
    >("");

    const [showCancelWarning, setShowCancelWarning] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);

    // Load data when editing
    useEffect(() => {
      if (isOpen && store.editingReport) {
        setIsEditMode(true);
        const report = store.editingReport;
        
        setModalReportType(report.reportType);
        setModalFile(null); // Don't pre-populate file for editing
        
        // Format date for input[type="date"]
        const dateStr = report.dateOfTest instanceof Date
          ? report.dateOfTest.toISOString().split("T")[0]
          : new Date(report.dateOfTest).toISOString().split("T")[0];
        setModalDateOfTest(dateStr);
        
        setModalFacilityName(report.facilityName);
        setModalDescription(report.description || "");
        setModalTestSource(report.testSource as "internal" | "external");
      } else if (isOpen) {
        setIsEditMode(false);
        resetModalFields();
      }
    }, [isOpen, store.editingReport]);

    const hasUnsavedChanges =
      modalReportType !== "" ||
      modalFile !== null ||
      modalDateOfTest !== "" ||
      modalFacilityName !== "" ||
      modalDescription !== "" ||
      modalTestSource !== "";

    // For edit mode, file is optional. For create mode, it's required.
    const isFormValid = isEditMode
      ? !!modalReportType && !!modalDateOfTest && !!modalTestSource && !!modalFacilityName
      : !!modalFile && !!modalReportType && !!modalDateOfTest && !!modalTestSource && !!modalFacilityName;

    const handleCloseModal = () => {
      if (hasUnsavedChanges) {
        setShowCancelWarning(true);
      } else {
        resetModalFields();
        store.clearEditingReport();
        onOpenChange(false);
      }
    };

    const resetModalFields = () => {
      setModalReportType("");
      setModalFile(null);
      setModalDateOfTest("");
      setModalFacilityName("");
      setModalDescription("");
      setModalTestSource("");
      setIsEditMode(false);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0] ?? null;
      if (!file) return;

      const allowed = [
        "application/pdf",
        "image/jpeg",
        "image/png",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      ];

      if (
        !allowed.includes(file.type) &&
        !file.name.match(/\.(pdf|jpe?g|png|docx?|txt)$/i)
      ) {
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

      if (!isEditMode && !modalFile) {
        toast.error("Please select a file");
        return;
      }

      if (!modalTestSource) {
        toast.error("Please select test source");
        return;
      }

      setIsSaving(true);

      try {
        const reportData = {
          appointmentId: String(store.appointment.apptId),
          reportType: modalReportType,
          dateOfTest: modalDateOfTest,
          facilityName: modalFacilityName,
          testSource: modalTestSource,
          description: modalDescription,
        };

        // If editing, include report ID and other fields
        if (isEditMode && store.editingReport) {
          const res = await uploadReportComplete(
            modalFile, // Can be null if no new file
            {
              ...reportData,
              reportId: store.editingReport.id,
              existingReportUrl: store.editingReport.reportUrl,
              branchId: store.editingReport.branchId,
              patientId: store.editingReport.patientId,
              visitId: store.editingReport.visitId,
              doctorId: store.editingReport.doctorId,
            }
          );

          if (res.isData()) {
            toast.success("Report updated successfully");
            resetModalFields();
            store.clearEditingReport();
            onOpenChange(false);
            onSave();
          } else {
            toast.error(res.getError()?.message || "Failed to update report");
          }
        } else {
          // Creating new report
          const res = await uploadReportComplete(modalFile!, reportData);

          if (res.isData()) {
            toast.success("Report uploaded successfully");
            resetModalFields();
            onOpenChange(false);
            onSave();
          } else {
            toast.error(res.getError()?.message || "Failed to upload report");
          }
        }
      } catch (error) {
        console.error("Upload error:", error);
        toast.error(error instanceof Error ? error.message : "Failed to save report");
      } finally {
        setIsSaving(false);
      }
    };

    return (
      <>
        <ActionDialog
          open={isOpen}
          onOpenChange={(open) => {
            if (!open) handleCloseModal();
          }}
        >
          <ActionDialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <ActionDialogHeader>
              <ActionDialogTitle>
                {isEditMode ? "Edit Report" : "Add New Report"}
              </ActionDialogTitle>
            </ActionDialogHeader>

            <ActionDialogBody className="p-6">
              <div className="grid grid-cols-2 gap-6">
                {/* Report Type */}
                <div className="space-y-2">
                  <Label>
                    Report Type <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={modalReportType}
                    onValueChange={setModalReportType}
                  >
                    <SelectTrigger>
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
                  <Label>
                    Date of Test <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    type="date"
                    value={modalDateOfTest}
                    onChange={(e) => setModalDateOfTest(e.target.value)}
                  />
                </div>

                {/* Test Source + Facility Name */}
                <div className="col-span-2 grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>
                      Where test was done? <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={modalTestSource}
                      onValueChange={(val) =>
                        setModalTestSource(val as "internal" | "external")
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select source" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="internal">At this hospital</SelectItem>
                        <SelectItem value="external">At another lab / hospital</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>
                      Hospital/Lab Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      placeholder="e.g., City General Hospital"
                      value={modalFacilityName}
                      onChange={(e) => setModalFacilityName(e.target.value)}
                    />
                  </div>
                </div>

                {/* File Upload */}
                <div className="col-span-2 space-y-2">
                  <Label>
                    Upload Report {!isEditMode && <span className="text-red-500">*</span>}
                    {isEditMode && (
                      <span className="text-sm text-gray-500 ml-2">
                        (Optional - leave empty to keep existing file)
                      </span>
                    )}
                  </Label>

                  <div
                    className={`relative border-2 border-dashed rounded-xl p-6 text-center ${
                      modalFile
                        ? "border-green-300 bg-green-50"
                        : "border-gray-300 hover:border-blue-300 hover:bg-blue-50/30"
                    }`}
                  >
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                      onChange={handleFileChange}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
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
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : isEditMode && store.editingReport?.fileName ? (
                      <div className="text-center">
                        <p className="text-sm text-gray-600 mb-2">
                          Current file: <span className="font-medium">{store.editingReport.fileName}</span>
                        </p>
                        <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                        <p className="text-sm text-gray-500">
                          Click to upload new file (optional)
                        </p>
                      </div>
                    ) : (
                      <>
                        <Upload className="h-10 w-10 mx-auto mb-3 text-gray-400" />
                        <p className="text-gray-900 font-medium">
                          Click to select file
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          PDF, JPG, PNG, DOC (max 10MB)
                        </p>
                      </>
                    )}
                  </div>
                </div>

                {/* Description */}
                <div className="col-span-2 space-y-2">
                  <Label>Description </Label>
                  <Textarea
                    placeholder="Why the test was done..."
                    value={modalDescription}
                    onChange={(e) => setModalDescription(e.target.value)}
                    rows={3}
                    className="resize-none"
                  />
                </div>
              </div>
            </ActionDialogBody>

            <ActionDialogFooter>
              <Button variant="outline" onClick={handleCloseModal}>
                Cancel
              </Button>
              <Button
                variant="default"
                onClick={handleSaveReport}
                disabled={!isFormValid || isSaving}
              >
                {isSaving ? (isEditMode ? "Updating..." : "Uploading...") : (isEditMode ? "Update Report" : "Upload Report")}
              </Button>
            </ActionDialogFooter>
          </ActionDialogContent>
        </ActionDialog>

        <ConfirmationDialog
          open={showCancelWarning}
          onOpenChange={setShowCancelWarning}
          title="Unsaved Changes"
          description="You have unsaved changes. Discard them?"
          confirmLabel="Discard"
          cancelLabel="Stay"
          onConfirm={() => {
            resetModalFields();
            store.clearEditingReport();
            onOpenChange(false);
          }}
          onCancel={() => setShowCancelWarning(false)}
          variant="destructive"
        />
      </>
    );
  }
);