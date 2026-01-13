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
import { Check, Upload, AlertCircle } from "lucide-react";
import { toast } from "@/ui/components/toast";
import { uploadReportComplete } from "@/domain/patients/reports_upload/services/services";
import { REPORT_TYPE_OPTIONS } from "@/domain/patients/reports_upload/constants/reportconstants";
import {
    validateReportForm,
    validateReportFile,
    validateDateOfTest,
    validateFacilityName,
    validateReportType,
    validateTestSource,
} from "@/domain/validation/reportvalidations";
import type { ReportFormErrors } from "@/domain/validation/reportvalidations";

interface UploadFileModalProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    onSave: () => void;
    appointmentId: string;
    patientId: string; // Added patientId
}

// Add this helper function at the top of the file (outside component)
function formatDateForInput(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date;

    // Get local date components to avoid timezone shift
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

export const UploadFileModal: React.FC<UploadFileModalProps> = observer(
    ({ isOpen, onOpenChange, onSave, appointmentId, patientId }) => {
        const store = useContext(UploadFileContext)!;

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

        const [errors, setErrors] = useState<ReportFormErrors>({});
        const [touchedFields, setTouchedFields] = useState<Set<string>>(new Set());

        useEffect(() => {
            if (isOpen && store.editingReport) {
                const r = store.editingReport;
                setIsEditMode(true);
                setModalReportType(r.reportType);
                setModalFile(null);

                // ✅ FIX: Use local date formatting to prevent timezone shift
                setModalDateOfTest(
                    r.dateOfTest ? formatDateForInput(r.dateOfTest) : ""
                );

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
            setTouchedFields(new Set());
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

        // Mark field as touched
        const markTouched = (field: string) => {
            setTouchedFields((prev) => new Set(prev).add(field));
        };

        // Real-time validation handlers
        const handleReportTypeChange = (value: string) => {
            setModalReportType(value);
            markTouched("reportType");

            const error = validateReportType(value);
            setErrors((prev) => ({
                ...prev,
                reportType: error || undefined,
            }));
        };

        const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            const value = e.target.value;
            setModalDateOfTest(value);
            markTouched("dateOfTest");

            const error = validateDateOfTest(value);
            setErrors((prev) => ({
                ...prev,
                dateOfTest: error || undefined,
            }));
        };

        const handleTestSourceChange = (value: string) => {
            setModalTestSource(value as "internal" | "external");
            markTouched("testSource");

            const error = validateTestSource(value);
            setErrors((prev) => ({
                ...prev,
                testSource: error || undefined,
            }));
        };

        const handleFacilityNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            const value = e.target.value;
            setModalFacilityName(value);
            markTouched("facilityName");

            const error = validateFacilityName(value);
            setErrors((prev) => ({
                ...prev,
                facilityName: error || undefined,
            }));
        };

        const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            const selected = e.target.files?.[0] ?? null;
            markTouched("file");

            if (selected) {
                const fileError = validateReportFile(selected);

                if (fileError) {
                    setModalFile(null);
                    setErrors((prev) => ({
                        ...prev,
                        file: fileError,
                    }));
                    e.target.value = "";
                    return;
                }

                setErrors((prev) => ({
                    ...prev,
                    file: undefined,
                }));
            }

            setModalFile(selected);
        };

        const handleSaveReport = async () => {
            // Mark all fields as touched on submit
            setTouchedFields(
                new Set([
                    "reportType",
                    "dateOfTest",
                    "testSource",
                    "facilityName",
                    "file",
                ])
            );

            const fieldErrors = validateReportForm({
                reportType: modalReportType,
                dateOfTest: modalDateOfTest,
                testSource: modalTestSource,
                facilityName: modalFacilityName,
                isEditMode,
                file: modalFile,
            });

            setErrors(fieldErrors);

            if (Object.keys(fieldErrors).length > 0) {
                toast.error("Please fix all errors before submitting.");
                return;
            }

            setIsSaving(true);

            try {
                const baseData = {
                    appointmentId,
                    reportType: modalReportType,
                    dateOfTest: modalDateOfTest,
                    facilityName: modalFacilityName,
                    testSource: modalTestSource,
                    description: modalDescription,
                    branchId: facilityConfig.branchId,
                    patientId: patientId, // Added patientId
                };

                if (isEditMode && store.editingReport) {
                    const res = await uploadReportComplete(modalFile, {
                        ...baseData,
                        reportId: store.editingReport.id,
                        existingReportUrl: store.editingReport.reportUrl,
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
            } catch (error) {
                console.error("Upload error:", error);
                toast.error("Unexpected error occurred. Please try again.");
            } finally {
                setIsSaving(false);
            }
        };

        // Helper to show error only if field is touched
        const showError = (field: string) => {
            return touchedFields.has(field) && errors[field as keyof ReportFormErrors];
        };

        return (
            <>
                <ActionDialog
                    open={isOpen}
                    onOpenChange={(o) => !o && closeModalSafely()}
                >
                    <ActionDialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                        <ActionDialogHeader>
                            <ActionDialogTitle>
                                {isEditMode ? "Edit Report" : "Upload Report"}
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
                                        onValueChange={handleReportTypeChange}
                                    >
                                        <SelectTrigger
                                            className={showError("reportType") ? "border-red-500" : ""}
                                        >
                                            <SelectValue placeholder="Select report type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {REPORT_TYPE_OPTIONS.map((opt) => (
                                                <SelectItem key={opt.value} value={opt.value}>
                                                    {opt.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {showError("reportType") && (
                                        <div className="flex items-center gap-1 text-red-600 text-sm">
                                            <AlertCircle className="h-4 w-4" />
                                            <span>{errors.reportType}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Date of Test */}
                                <div className="space-y-2">
                                    <Label>
                                        Date of Test <span className="text-red-500">*</span>
                                    </Label>
                                    <Input
                                        type="date"
                                        value={modalDateOfTest}
                                        onChange={handleDateChange}
                                        onBlur={() => markTouched("dateOfTest")}
                                        max={new Date().toISOString().split("T")[0]}
                                        className={showError("dateOfTest") ? "border-red-500" : ""}
                                    />
                                    {showError("dateOfTest") && (
                                        <div className="flex items-center gap-1 text-red-600 text-sm">
                                            <AlertCircle className="h-4 w-4" />
                                            <span>{errors.dateOfTest}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Source & Facility */}
                                <div className="col-span-2 grid grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label>
                                            Where the test was done?{" "}
                                            <span className="text-red-500">*</span>
                                        </Label>
                                        <Select
                                            value={modalTestSource}
                                            onValueChange={handleTestSourceChange}
                                        >
                                            <SelectTrigger
                                                className={showError("testSource") ? "border-red-500" : ""}
                                            >
                                                <SelectValue placeholder="Select source" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="internal">
                                                    At this hospital
                                                </SelectItem>
                                                <SelectItem value="external">
                                                    Another lab / hospital
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                        {showError("testSource") && (
                                            <div className="flex items-center gap-1 text-red-600 text-sm">
                                                <AlertCircle className="h-4 w-4" />
                                                <span>{errors.testSource}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label>
                                            Hospital/Facility Name{" "}
                                            <span className="text-red-500">*</span>
                                        </Label>
                                        <Input
                                            value={modalFacilityName}
                                            onChange={handleFacilityNameChange}
                                            onBlur={() => markTouched("facilityName")}
                                            placeholder="Enter facility name"
                                            maxLength={100}
                                            className={showError("facilityName") ? "border-red-500" : ""}
                                        />
                                        {showError("facilityName") && (
                                            <div className="flex items-center gap-1 text-red-600 text-sm">
                                                <AlertCircle className="h-4 w-4" />
                                                <span>{errors.facilityName}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* File Upload */}
                                <div className="col-span-2 space-y-2">
                                    <Label>
                                        Upload Report{" "}
                                        {!isEditMode && <span className="text-red-500">*</span>}
                                    </Label>
                                    <div
                                        className={`relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${showError("file")
                                                ? "border-red-500 bg-red-50"
                                                : "hover:border-gray-400"
                                            }`}
                                    >
                                        <input
                                            type="file"
                                            accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                                            className="absolute inset-0 opacity-0 cursor-pointer"
                                            onChange={handleFileChange}
                                        />
                                        {modalFile ? (
                                            <div className="flex items-center justify-center gap-3">
                                                <Check className="text-green-600" />
                                                <span className="text-sm font-medium">
                                                    {modalFile.name}
                                                </span>
                                            </div>
                                        ) : isEditMode && store.editingReport?.fileName ? (
                                            <div className="text-sm">
                                                <p className="text-gray-600">Current file:</p>
                                                <p className="font-medium">
                                                    {store.editingReport.fileName}
                                                </p>
                                            </div>
                                        ) : (
                                            <div className="space-y-2">
                                                <Upload className="h-10 w-10 mx-auto text-gray-400" />
                                                <p className="text-sm text-gray-600">
                                                    Click to select a file
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    PDF, JPG, PNG (max 100 MB)
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                    {showError("file") && (
                                        <div className="flex items-center gap-1 text-red-600 text-sm">
                                            <AlertCircle className="h-4 w-4" />
                                            <span>{errors.file}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Description */}
                                <div className="col-span-2">
                                    <Label>Description (Optional)</Label>
                                    <Textarea
                                        rows={3}
                                        value={modalDescription}
                                        onChange={(e) => setModalDescription(e.target.value)}
                                        placeholder="Add notes about this test why was it done, etc."
                                        maxLength={250}
                                    />
                                    <p className="text-xs text-gray-500 mt-1">
                                        {modalDescription.length}/250 characters
                                    </p>
                                </div>
                            </div>
                        </ActionDialogBody>

                        <ActionDialogFooter>
                            <Button variant="outline" onClick={closeModalSafely}>
                                Cancel
                            </Button>
                            <Button disabled={isSaving} onClick={handleSaveReport}>
                                {isSaving
                                    ? "Saving..."
                                    : isEditMode
                                        ? "Update Report"
                                        : "Upload Report"}
                            </Button>
                        </ActionDialogFooter>
                    </ActionDialogContent>
                </ActionDialog>

                <ConfirmationDialog
                    open={showCancelWarning}
                    onOpenChange={setShowCancelWarning}
                    title="Unsaved Changes"
                    description="You have unsaved changes. Are you sure you want to discard them?"
                    confirmLabel="Discard"
                    cancelLabel="Continue Editing"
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
