import React from "react";
import { observer } from "mobx-react-lite";
import { useUploadFileStore } from "./context";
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
    ActionDialogContent,
    ActionDialogFooter,
    ActionDialogHeader,
    ActionDialogTitle,
} from "@/ui/components/dialog/action-dialog";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { Check, Upload, AlertCircle } from "lucide-react";
import { REPORT_TYPE_OPTIONS } from "@/domain/patients/reports_upload/constants/reportconstants";
import type { ReportFormErrors } from "@/domain/validation/reportvalidations";

interface UploadFileModalProps {
    onSave: () => void;
}

export const UploadFileModal: React.FC<UploadFileModalProps> = observer(
    ({ onSave }) => {
        const store = useUploadFileStore();

        const hasUnsavedChanges =
            store.modalReportType ||
            store.modalFile ||
            store.modalDateOfTest ||
            store.modalFacilityName ||
            store.modalDescription ||
            store.modalTestSource;

        const closeModalSafely = () => {
            if (hasUnsavedChanges) store.setShowCancelWarning(true);
            else {
                store.resetModal();
                store.setIsModalOpen(false);
            }
        };

        // Helper to show error only if field is touched
        const showError = (field: string) => {
            return store.touchedFields.has(field) && store.errors[field as keyof ReportFormErrors];
        };

        return (
            <>
                <ActionDialog
                    open={store.isModalOpen}
                    onOpenChange={(o) => !o && closeModalSafely()}
                >
                    <ActionDialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                        <ActionDialogHeader>
                            <ActionDialogTitle>
                                {store.isEditMode ? "Edit Report" : "Upload Report"}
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
                                        value={store.modalReportType}
                                        onValueChange={(v) => store.setModalReportType(v)}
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
                                            <span>{store.errors.reportType}</span>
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
                                        value={store.modalDateOfTest}
                                        onChange={(e) => store.setModalDateOfTest(e.target.value)}
                                        onBlur={() => store.markTouched("dateOfTest")}
                                        max={new Date().toISOString().split("T")[0]}
                                        className={showError("dateOfTest") ? "border-red-500" : ""}
                                    />
                                    {showError("dateOfTest") && (
                                        <div className="flex items-center gap-1 text-red-600 text-sm">
                                            <AlertCircle className="h-4 w-4" />
                                            <span>{store.errors.dateOfTest}</span>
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
                                            value={store.modalTestSource}
                                            onValueChange={(v) => store.setModalTestSource(v as any)}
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
                                                <span>{store.errors.testSource}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label>
                                            Hospital/Facility Name{" "}
                                            <span className="text-red-500">*</span>
                                        </Label>
                                        <Input
                                            value={store.modalFacilityName}
                                            onChange={(e) => store.setModalFacilityName(e.target.value)}
                                            onBlur={() => store.markTouched("facilityName")}
                                            placeholder="Enter facility name"
                                            maxLength={100}
                                            className={showError("facilityName") ? "border-red-500" : ""}
                                        />
                                        {showError("facilityName") && (
                                            <div className="flex items-center gap-1 text-red-600 text-sm">
                                                <AlertCircle className="h-4 w-4" />
                                                <span>{store.errors.facilityName}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* File Upload */}
                                <div className="col-span-2 space-y-2">
                                    <Label>
                                        Upload Report{" "}
                                        {!store.isEditMode && <span className="text-red-500">*</span>}
                                    </Label>
                                    <div
                                        className={`relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${showError("file")
                                            ? "border-red-500 bg-red-50"
                                            : "hover:border-gray-400"
                                            }`}
                                    >
                                        <input
                                            type="file"
                                            accept=".pdf,.jpg,.jpeg,.png,"
                                            className="absolute inset-0 opacity-0 cursor-pointer"
                                            onChange={(e) => store.setModalFile(e.target.files?.[0] || null)}
                                        />
                                        {store.modalFile ? (
                                            <div className="flex items-center justify-center gap-3">
                                                <Check className="text-green-600" />
                                                <span className="text-sm font-medium">
                                                    {store.modalFile.name}
                                                </span>
                                            </div>
                                        ) : store.isEditMode && store.editingReport?.fileName ? (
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
                                            <span>{store.errors.file}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Description */}
                                <div className="col-span-2">
                                    <Label>Description (Optional)</Label>
                                    <Textarea
                                        rows={3}
                                        value={store.modalDescription}
                                        onChange={(e) => store.setModalDescription(e.target.value)}
                                        placeholder="Add notes about this test why was it done, etc."
                                        maxLength={250}
                                    />
                                    <p className="text-xs text-gray-500 mt-1">
                                        {store.modalDescription.length}/250 characters
                                    </p>
                                </div>
                            </div>
                        </ActionDialogBody>

                        <ActionDialogFooter>
                            <Button variant="outline" onClick={closeModalSafely}>
                                Cancel
                            </Button>
                            <Button disabled={store.isSaving} onClick={() => store.handleSaveReport(onSave)}>
                                {store.isSaving
                                    ? "Saving..."
                                    : store.isEditMode
                                        ? "Update Report"
                                        : "Upload Report"}
                            </Button>
                        </ActionDialogFooter>
                    </ActionDialogContent>
                </ActionDialog>

                <ConfirmationDialog
                    open={store.showCancelWarning}
                    onOpenChange={(v) => store.setShowCancelWarning(v)}
                    title="Unsaved Changes"
                    description="You have unsaved changes. Are you sure you want to discard them?"
                    confirmLabel="Discard"
                    cancelLabel="Continue Editing"
                    onConfirm={() => {
                        store.resetModal();
                        store.setShowCancelWarning(false);
                        store.setIsModalOpen(false);
                    }}
                    variant="destructive"
                />
            </>
        );
    }
);
