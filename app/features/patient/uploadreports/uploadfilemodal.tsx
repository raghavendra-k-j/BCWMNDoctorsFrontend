// src/pages/upload-file/uploadFileModal.tsx

import React, { useState, useEffect, useContext } from "react";
import { observer } from "mobx-react-lite";
import { UploadFileContext } from "./context";
import { Button } from "@/ui/components/button/button";
import { Input } from "@/ui/components/input";
import { Textarea } from "@/ui/components/textarea";
import { Label } from "@/ui/components/label";
import { facilityConfig } from "@/core/config/facility-config";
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
  ActionDialogContent,
  ActionDialogFooter,
  ActionDialogHeader,
  ActionDialogTitle,
} from "@/ui/components/dialog/action-dialog";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { Check, Upload } from "lucide-react";
import { toast } from "@/ui/components/toast";
import { uploadReportComplete } from "@/domain/patients/reports_upload/services/services";
import { REPORT_TYPE_OPTIONS } from "@/domain/patients/reports_upload/constants/reportconstants";
import { validateReportForm } from "@/domain/validation/reportvalidations";
import type { ReportFormErrors } from "@/domain/validation/reportvalidations";
interface UploadFileModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: () => void;
}

export const UploadFileModal: React.FC<UploadFileModalProps> = observer(
  ({ isOpen, onOpenChange, onSave }) => {
    const store = useContext(UploadFileContext)!;

    const [modalReportType, setModalReportType] = useState("");
    const [modalFile, setModalFile] = useState<File | null>(null);
    const [modalDateOfTest, setModalDateOfTest] = useState("");
    const [modalFacilityName, setModalFacilityName] = useState("");
    const [modalDescription, setModalDescription] = useState("");
    const [modalTestSource, setModalTestSource] = useState<"internal" | "external" | "">("");

    const [showCancelWarning, setShowCancelWarning] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isEditMode, setIsEditMode] = useState(false);

    // Field-level errors
    const [errors, setErrors] = useState<ReportFormErrors>({});

    useEffect(() => {
      if (isOpen && store.editingReport) {
        setIsEditMode(true);
        const r = store.editingReport;
        setModalReportType(r.reportType);
        setModalFile(null);
        setModalDateOfTest(r.dateOfTest ? new Date(r.dateOfTest).toISOString().split("T")[0] : "");
        setModalFacilityName(r.facilityName);
        setModalDescription(r.description || "");
        setModalTestSource(r.testSource as "internal" | "external");
      } else if (isOpen) {
        resetModal();
      }
    }, [isOpen, store.editingReport]);

    const resetModal = () => {
      setModalReportType("");
      setModalFile(null);
      setModalDateOfTest("");
      setModalFacilityName("");
      setModalDescription("");
      setModalTestSource("");
      setIsEditMode(false);
      setErrors({});
    };

    const hasUnsavedChanges =
      modalReportType ||
      modalFile ||
      modalDateOfTest ||
      modalFacilityName ||
      modalDescription ||
      modalTestSource;

    const closeModalSafely = () => {
      if (hasUnsavedChanges) setShowCancelWarning(true);
      else {
        resetModal();
        store.clearEditingReport();
        onOpenChange(false);
      }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const selected = e.target.files?.[0] ?? null;
      setModalFile(selected);
    };

    const handleSaveReport = async () => {
      const fieldErrors = validateReportForm({
        reportType: modalReportType,
        dateOfTest: modalDateOfTest,
        testSource: modalTestSource,
        facilityName: modalFacilityName,
        isEditMode,
        file: modalFile,
      });

      setErrors(fieldErrors);

      if (Object.keys(fieldErrors).length > 0) return;

      if (!store.appointment) {
        toast.error("Appointment details missing.");
        return;
      }

      setIsSaving(true);

      try {
        const baseData = {
      
          appointmentId: String(store.appointment.apptId),
          reportType: modalReportType,
          dateOfTest: modalDateOfTest,
          facilityName: modalFacilityName,
          testSource: modalTestSource,
          description: modalDescription,
           branchId: facilityConfig.branchId,  
        };

        if (isEditMode && store.editingReport) {
          const res = await uploadReportComplete(modalFile, {
            ...baseData,
            reportId: store.editingReport.id,
            existingReportUrl: store.editingReport.reportUrl,
            //branchId: store.editingReport.branchId!,
            branchId:facilityConfig.branchId, 
            patientId: store.editingReport.patientId,
            visitId: store.editingReport.visitId,
            doctorId: store.editingReport.doctorId,
          });

          if (!res.isData()) {
            toast.error(res.getError()?.message || "Failed to update report");
          } else {
            toast.success("Report updated successfully");
            onSave();
            resetModal();
            store.clearEditingReport();
            onOpenChange(false);
          }
        } else {
          const res = await uploadReportComplete(modalFile!, baseData);

          if (!res.isData()) {
            toast.error(res.getError()?.message || "Failed to upload report");
          } else {
            toast.success("Report uploaded successfully");
            onSave();
            resetModal();
            onOpenChange(false);
          }
        }
      } catch {
        toast.error("Unexpected error occurred.");
      } finally {
        setIsSaving(false);
      }
    };

    return (
      <>
        <ActionDialog
          open={isOpen}
          onOpenChange={(o) => {
            if (!o) closeModalSafely();
          }}
        >
          <ActionDialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <ActionDialogHeader>
              <ActionDialogTitle>{isEditMode ? "Edit Report" : "Upload Report"}</ActionDialogTitle>
            </ActionDialogHeader>

            <ActionDialogBody className="p-6">
              <div className="grid grid-cols-2 gap-6">
                {/* Report Type */}
                <div className="space-y-2">
                  <Label>Report Type <span className="text-red-500">*</span></Label>
                  <Select value={modalReportType} onValueChange={setModalReportType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select report type" />
                    </SelectTrigger>
                    <SelectContent>
                      {REPORT_TYPE_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.reportType && <p className="text-red-600 text-sm mt-1">{errors.reportType}</p>}
                </div>

                {/* Date of Test */}
                <div className="space-y-2">
                  <Label>Date of Test <span className="text-red-500">*</span></Label>
                  <Input type="date" value={modalDateOfTest} onChange={(e) => setModalDateOfTest(e.target.value)} />
                  {errors.dateOfTest && <p className="text-red-600 text-sm mt-1">{errors.dateOfTest}</p>}
                </div>

                {/* Test Source + Facility */}
                <div className="col-span-2 grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label>Where the test was done? <span className="text-red-500">*</span></Label>
                    <Select value={modalTestSource} onValueChange={(v) => setModalTestSource(v as "internal" | "external")}>
                      <SelectTrigger><SelectValue placeholder="Select source" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="internal">At this hospital</SelectItem>
                        <SelectItem value="external">Another lab / hospital</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.testSource && <p className="text-red-600 text-sm mt-1">{errors.testSource}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label>Hospital/Faciltiy Name <span className="text-red-500">*</span></Label>
                    <Input placeholder="e.g. City Hospital" value={modalFacilityName} onChange={(e) => setModalFacilityName(e.target.value)} />
                    {errors.facilityName && <p className="text-red-600 text-sm mt-1">{errors.facilityName}</p>}
                  </div>
                </div>

                {/* File Upload */}
                <div className="col-span-2 space-y-2">
                  <Label>Upload Report {!isEditMode ? <span className="text-red-500">*</span> : "(optional)"}</Label>
                  <div className="relative border-2 border-dashed rounded-xl p-6 text-center hover:bg-blue-50/30 cursor-pointer">
                    <input type="file" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleFileChange} />
                    {modalFile ? (
                      <div className="flex items-center gap-3">
                        <Check className="text-green-600" />
                        <span>{modalFile.name}</span>
                      </div>
                    ) : isEditMode && store.editingReport?.fileName ? (
                      <p>Current file: {store.editingReport.fileName}</p>
                    ) : (
                      <>
                        <Upload className="h-10 w-10 mx-auto text-gray-400" />
                        <p>Select a file (PDF, JPG, PNG, DOC, DOCX)</p>
                      </>
                    )}
                  </div>
                  {errors.file && <p className="text-red-600 text-sm mt-1">{errors.file}</p>}
                </div>

                {/* Description */}
                <div className="col-span-2">
                  <Label>Description</Label>
                  <Textarea rows={3} value={modalDescription} onChange={(e) => setModalDescription(e.target.value)} />
                </div>
              </div>
            </ActionDialogBody>

            <ActionDialogFooter>
              <Button variant="outline" onClick={closeModalSafely}>Cancel</Button>
              <Button disabled={isSaving} onClick={handleSaveReport}>
                {isSaving ? "Saving..." : isEditMode ? "Update Report" : "Upload Report"}
              </Button>
            </ActionDialogFooter>
          </ActionDialogContent>
        </ActionDialog>

        {/* Unsaved changes dialog */}
        <ConfirmationDialog
          open={showCancelWarning}
          onOpenChange={setShowCancelWarning}
          title="Unsaved Changes"
          description="You have unsaved changes. Discard them?"
          confirmLabel="Discard"
          cancelLabel="Stay"
          onConfirm={() => {
            resetModal();
            store.clearEditingReport();
            onOpenChange(false);
          }}
          variant="destructive"
        />
      </>
    );
  }
);
