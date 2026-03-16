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
import { ActionDialog, ActionDialogBody, ActionDialogContent, ActionDialogFooter, ActionDialogHeader, ActionDialogTitle } from "@/ui/components/dialog/action-dialog";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import { Check, Upload, AlertCircle, FileText, X } from "lucide-react";
import type { ReportFormErrors } from "@/domain/validation/reportvalidations";
import { TestType } from "@/domain/patients/reports_upload/models/test-type";
import { TestLocation } from "@/domain/patients/reports_upload/models/test-location";
import { patientNamespace } from "@/i18n/namespaces";
import { useSessionStore } from "@/features/session/context";
import { canCreateMedicalReport, canEditMedicalReport } from "@/features/shared/permissions";

interface UploadFileModalProps {
    onSave: () => void;
}

const BranchSelect = observer(() => {
    const store = useUploadFileStore();
    const hasError = store.touchedFields.has("facilityName") && store.errors.facilityName;

    return (
        <Select
            value={store.modalFacilityName}
            onValueChange={(v) => store.setModalFacilityName(v)}
        >
            <SelectTrigger
                className={hasError ? "border-destructive" : ""}
            >
                <SelectValue placeholder={store.t("select_branch_placeholder", { ns: patientNamespace, defaultValue: "Select branch" })} />
            </SelectTrigger>
            <SelectContent>
                {store.branchOptions.map((branch) => (
                    <SelectItem key={branch.branchId} value={branch.name}>
                        {branch.name}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
});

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
                                {store.isEditMode
                                    ? store.t("edit_report_title", { ns: patientNamespace })
                                    : store.t("upload_report_title", { ns: patientNamespace })}
                            </ActionDialogTitle>
                        </ActionDialogHeader>

                        <ActionDialogBody className="p-6">
                            <div className="grid grid-cols-2 gap-6">
                                {/* Report Type */}
                                <div className="space-y-2">
                                    <Label>
                                        {store.t("report_type_label", { ns: patientNamespace })} <span className="text-destructive">*</span>
                                    </Label>
                                    <Select
                                        value={store.modalReportType}
                                        onValueChange={(v) => store.setModalReportType(v)}
                                    >
                                        <SelectTrigger
                                            className={showError("reportType") ? "border-destructive" : ""}
                                        >
                                            <SelectValue placeholder={store.t("select_report_type_placeholder", { ns: patientNamespace, defaultValue: "Select report type" })} />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {TestType.list.map((opt) => (
                                                <SelectItem key={opt.value} value={opt.value}>
                                                    {opt.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {showError("reportType") && (
                                        <div className="flex items-center gap-1 text-destructive text-sm">
                                            <AlertCircle className="h-4 w-4" />
                                            <span>{store.errors.reportType}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Date of Test */}
                                <div className="space-y-2">
                                    <Label>
                                        {store.t("performed_date_label", { ns: patientNamespace })}<span className="text-destructive">*</span>
                                    </Label>
                                    <Input
                                        type="date"
                                        value={store.modalDateOfTest}
                                        onChange={(e) => store.setModalDateOfTest(e.target.value)}
                                        onBlur={() => store.markTouched("dateOfTest")}
                                        max={new Date().toISOString().split("T")[0]}
                                        className={showError("dateOfTest") ? "border-destructive" : ""}
                                    />
                                    {showError("dateOfTest") && (
                                        <div className="flex items-center gap-1 text-destructive text-sm">
                                            <AlertCircle className="h-4 w-4" />
                                            <span>{store.errors.dateOfTest}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Source & Facility */}
                                <div className="col-span-2 grid grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label>
                                            {store.t("where_test_done_label", { ns: patientNamespace })}{" "}
                                            <span className="text-destructive">*</span>
                                        </Label>
                                        <Select
                                            value={store.modalTestSource}
                                            onValueChange={(v) => store.setModalTestSource(v as any)}
                                        >
                                            <SelectTrigger
                                                className={showError("testSource") ? "border-destructive" : ""}
                                            >
                                                <SelectValue placeholder={store.t("select_source_placeholder", { ns: patientNamespace })} />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {TestLocation.list.map((loc) => (
                                                    <SelectItem key={loc.value} value={loc.value}>
                                                        {loc.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {showError("testSource") && (
                                            <div className="flex items-center gap-1 text-destructive text-sm">
                                                <AlertCircle className="h-4 w-4" />
                                                <span>{store.errors.testSource}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label>
                                            {store.modalTestSource === TestLocation.AT_THIS_HOSPITAL.value
                                                ? store.t("select_branch_placeholder", {
                                                    ns: patientNamespace,

                                                })
                                                : store.t("facility_name_label", {
                                                    ns: patientNamespace,
                                                })}{" "}
                                            <span className="text-destructive">*</span>
                                        </Label>
                                        {store.modalTestSource === TestLocation.AT_THIS_HOSPITAL.value ? (
                                            <BranchSelect />
                                        ) : (

                                            <Input
                                                value={store.modalFacilityName}
                                                onChange={(e) => store.setModalFacilityName(e.target.value)}
                                                onBlur={() => store.markTouched("facilityName")}
                                                placeholder={store.t("enter_facility_placeholder", { ns: patientNamespace })}
                                                maxLength={100}
                                                className={showError("facilityName") ? "border-destructive" : ""}
                                            />
                                        )}
                                        {showError("facilityName") && (
                                            <div className="flex items-center gap-1 text-destructive text-sm">
                                                <AlertCircle className="h-4 w-4" />
                                                <span>{store.errors.facilityName}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* File Upload */}
                                <div className="col-span-2 space-y-2">
                                    <Label>
                                        {store.t("upload_report_title", { ns: patientNamespace })} <span className="text-destructive">*</span>
                                    </Label>
                                    <div
                                        className={`relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${showError("file")
                                            ? "border-destructive bg-destructive/10 hover:border-destructive"
                                            : "hover:border-secondary"
                                            }`}
                                    >
                                        <input
                                            type="file"
                                            accept=".pdf,.jpg,.jpeg,.png,"
                                            className="absolute inset-0 opacity-0 cursor-pointer"
                                            onChange={(e) => store.setModalFile(e.target.files?.[0] || null)}
                                        />
                                        <div className="space-y-2">
                                            <Upload className="h-10 w-10 mx-auto text-gray-400" />
                                            <p className="text-sm text-secondary">
                                                {store.t("click_to_select_file", { ns: patientNamespace })}
                                            </p>
                                            <p className="text-xs text-secondary">
                                                {store.t("file_types_limit", { ns: patientNamespace })}
                                            </p>
                                        </div>
                                    </div>

                                    {(() => {
                                        const hasActiveFile = store.modalFile || (store.isEditMode && store.editingReport?.fileName && !store.isExistingFileRemoved);

                                        if (!hasActiveFile) return null;

                                        return (
                                            <div className="mt-4 space-y-2">
                                                <div className="flex items-center justify-between p-3 border rounded-xl bg-white shadow-sm">
                                                    <div className="flex items-center gap-3 overflow-hidden">

                                                        <div className="min-w-0">
                                                            <button
                                                                type="button"
                                                                onClick={(e) => {
                                                                    e.preventDefault();
                                                                    if (store.modalFile) {
                                                                        const url = URL.createObjectURL(store.modalFile);
                                                                        window.open(url, "_blank");
                                                                    } else if (store.editingReport?.reportUrl) {
                                                                        window.open(store.editingReport.reportUrl, "_blank");
                                                                    }
                                                                }}
                                                                className="text-sm font-medium text-primary truncate hover:text-primary hover:underline block text-left"
                                                            >
                                                                {store.modalFile?.name || store.editingReport?.fileName}
                                                            </button>

                                                        </div>
                                                    </div>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-8 w-8 p-0 text-secondary rounded-full"
                                                        onClick={() => {
                                                            if (store.modalFile) {
                                                                store.setModalFile(null);
                                                            } else {
                                                                store.setExistingFileRemoved(true);
                                                            }
                                                        }}
                                                    >
                                                        <X className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        );
                                    })()}
                                    {showError("file") && (
                                        <div className="flex items-center gap-1 text-destructive text-sm">
                                            <AlertCircle className="h-4 w-4" />
                                            <span>{store.errors.file}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Description */}
                                <div className="col-span-2 space-y-2">
                                    <Label>{store.t("description_optional_label", { ns: patientNamespace })}</Label>
                                    <Textarea
                                        rows={3}
                                        value={store.modalDescription}
                                        onChange={(e) => store.setModalDescription(e.target.value)}
                                        placeholder={store.t("description_placeholder", { ns: patientNamespace })}
                                        maxLength={250}
                                    />
                                    <p className="text-xs text-secondary mt-1">
                                        {store.modalDescription.length}/250 {store.t("characters_label", { ns: patientNamespace })}
                                    </p>
                                </div>
                            </div>
                        </ActionDialogBody>

                        <ActionDialogFooter>
                            <Button variant="outline" onClick={closeModalSafely}>
                                {store.t("cancel_button", { ns: patientNamespace })}
                            </Button>
                            {(() => {
                                const sessionStore = useSessionStore();
                                let hasPermission = false;

                                if (sessionStore.isPatientLoggedIn) {
                                    hasPermission = true;
                                } else if (sessionStore.isAdminLoggedIn) {
                                    const sessionRole = sessionStore.adminUser.sessionRole;
                                    hasPermission = store.isEditMode
                                        ? canEditMedicalReport(sessionRole)
                                        : canCreateMedicalReport(sessionRole);
                                }

                                if (!hasPermission) return null;

                                return (
                                    <Button disabled={store.isSaving} onClick={() => store.handleSaveReport(onSave)}>
                                        {store.isSaving
                                            ? store.t("saving_button", { ns: patientNamespace })
                                            : store.isEditMode
                                                ? store.t("update_report_button", { ns: patientNamespace })
                                                : store.t("upload_report_button", { ns: patientNamespace, defaultValue: "Upload Report" })}
                                    </Button>
                                );
                            })()}
                        </ActionDialogFooter>
                    </ActionDialogContent>
                </ActionDialog>

                <ConfirmationDialog
                    open={store.showCancelWarning}
                    onOpenChange={(v) => store.setShowCancelWarning(v)}
                    title={store.t("unsaved_changes_title", { ns: patientNamespace })}
                    description={store.t("unsaved_changes_description", { ns: patientNamespace })}
                    confirmLabel={store.t("discard_button", { ns: patientNamespace })}
                    cancelLabel={store.t("continue_editing_button", { ns: patientNamespace })}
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
