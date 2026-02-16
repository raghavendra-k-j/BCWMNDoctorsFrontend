import { makeObservable, observable, action, runInAction } from "mobx";
import type { TFunction } from "i18next";
import type { ApptListItem } from "@/domain/appt/models/appt-list-item";
import { ApptDerivedStatus, ApptDerivedPaymentStatus } from "@/domain/appt/models/appt-derived-statuses";
import { MedicalRecordsStatus } from "@/domain/appt/models/medical-records-status";
import type { PatientUploadedReportResponse } from "@/domain/patients/reports_upload/models/model";
import { TestType } from "@/domain/patients/reports_upload/models/test-type";
import { deletePatientUploadedReport, fetchPatientReportsByAppointment, uploadReportComplete, fetchPatientReportDetails } from "@/domain/patients/reports_upload/services/services";
import { getApptDetails } from "@/domain/appt/services/apptmgmt-service";
import { getBranchOptions } from "@/domain/patientmgmt/services/patients-service";
import type { BranchListItem } from "@/domain/facilitymgmt/models/branch-list-item";
import { viewLabReport } from "@/domain/patients/labrecords/services/lab_record_service";
import { toast } from "@/ui/components/toast";
import { facilityConfig } from "@/core/config/facility-config";
import {
    validateReportForm,
    validateReportFile,
    validateDateOfTest,
    validateFacilityName,
    validateReportType,
    validateTestSource,
} from "@/domain/validation/reportvalidations";
import type { ReportFormErrors } from "@/domain/validation/reportvalidations";
import { logger } from "@/core/utils/logger";

export interface UploadedReport {
    id: number;
    appointmentId: string;
    reportType: string;
    reportTypeLabel: string;
    files: File[];
    dateOfTest: Date;
    facilityName: string;
    description: string;
    testSource: string;
    reportUrl?: string;
    fileName?: string;
    reportName?: string;
    branchId?: number;
    patientId?: string;
    visitId?: number;
    doctorId?: number;
    reportOriginalName?: string;
}

function formatDateForInput(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

export class UploadFileStore {
    t: TFunction;
    appointment: ApptListItem | null = null;
    rows: UploadedReport[] = [];
    globalError: string = "";
    isLoading: boolean = false;
    editingReport: UploadedReport | null = null;

    // Modal & Form State
    isModalOpen: boolean = false;
    modalReportType: string = "";
    modalFile: File | null = null;
    modalDateOfTest: string = "";
    modalFacilityName: string = "";
    modalDescription: string = "";
    modalTestSource: string = "";
    isExistingFileRemoved: boolean = false;
    showCancelWarning: boolean = false;
    isSaving: boolean = false;
    isEditMode: boolean = false;
    errors: ReportFormErrors = {};
    touchedFields: Set<string> = new Set();
    branchOptions: BranchListItem[] = [];
    isBranchesLoading: boolean = false;

    patientId: string = "";
    appointmentId: string = "";

    constructor(t: TFunction) {
        this.t = t;
        makeObservable(this, {
            t: observable,
            setT: action,
            appointment: observable,
            rows: observable,
            globalError: observable,
            isLoading: observable,
            editingReport: observable,

            isModalOpen: observable,
            modalReportType: observable,
            modalFile: observable,
            modalDateOfTest: observable,
            modalFacilityName: observable,
            modalDescription: observable,
            modalTestSource: observable,
            isExistingFileRemoved: observable,
            showCancelWarning: observable,
            isSaving: observable,
            isEditMode: observable,
            errors: observable,
            patientId: observable,
            appointmentId: observable,
            touchedFields: observable,
            branchOptions: observable,
            isBranchesLoading: observable,

            setAppointment: action,
            init: action,
            loadData: action,
            addReport: action,
            removeRow: action,
            setGlobalError: action,
            setLoading: action,
            loadReportsFromAPI: action,
            setEditingReport: action,
            clearEditingReport: action,
            loadReportDetailsAndEdit: action,

            // New Actions
            setIsModalOpen: action,
            setModalReportType: action,
            setModalFile: action,
            setModalDateOfTest: action,
            setModalFacilityName: action,
            setModalDescription: action,
            setModalTestSource: action,
            setExistingFileRemoved: action,
            setShowCancelWarning: action,
            resetModal: action,
            markTouched: action,
            setErrors: action,
            loadBranchOptions: action,
        });
    }

    setT(t: TFunction) {
        this.t = t;
    }

    setAppointment(appt: ApptListItem | null) {
        this.appointment = appt;
        if (appt?.patientId && !this.patientId) {
            this.patientId = appt.patientId;
            console.log("Store: Set patientId from appointment", this.patientId);
        }
    }

    setGlobalError(msg: string) {
        this.globalError = msg;
    }

    setLoading(loading: boolean) {
        this.isLoading = loading;
    }

    setIsModalOpen(isOpen: boolean) {
        this.isModalOpen = isOpen;
    }

    setModalReportType(type: string) {
        this.modalReportType = type;
        this.markTouched("reportType");
        const error = validateReportType(type);
        this.setErrors({ ...this.errors, reportType: error || undefined });
    }

    setModalFile(file: File | null) {
        logger.debug("filename", file?.name)
        if (file) {
            debugger
            const error = validateReportFile(file);
            debugger
            if (error) {
                debugger
                toast.error("please upload a valid file");
                this.modalFile = null;
                this.markTouched("file");
                this.setErrors({ ...this.errors, file: error });
                return;
            }
        }

        this.modalFile = file;
        this.markTouched("file");
        if (file) {
            this.setErrors({ ...this.errors, file: undefined });
        } else {
            // Validate if required (if no existing file or existing is removed)
            if (!this.isEditMode || this.isExistingFileRemoved) {
                this.setErrors({ ...this.errors, file: "Please upload a report file." });
            } else {
                this.setErrors({ ...this.errors, file: undefined });
            }
        }
    }

    setModalDateOfTest(date: string) {
        this.modalDateOfTest = date;
        this.markTouched("dateOfTest");
        const error = validateDateOfTest(date);
        this.setErrors({ ...this.errors, dateOfTest: error || undefined });
    }

    setModalFacilityName(name: string) {
        this.modalFacilityName = name;
        this.markTouched("facilityName");
        const error = validateFacilityName(name);
        this.setErrors({ ...this.errors, facilityName: error || undefined });
    }

    setModalDescription(desc: string) {
        this.modalDescription = desc;
    }

    setModalTestSource(source: string) {
        if (this.modalTestSource !== source) {
            this.modalFacilityName = "";
        }
        this.modalTestSource = source;
        this.markTouched("testSource");
        const error = validateTestSource(source);
        this.setErrors({ ...this.errors, testSource: error || undefined });

        if (source === "At this hospital" && this.branchOptions.length === 0) {
            this.loadBranchOptions();
        }
    }

    async loadBranchOptions() {
        this.isBranchesLoading = true;
        try {
            const res = await getBranchOptions();
            if (res.isData()) {
                runInAction(() => {
                    this.branchOptions = res.getData();
                });
            }
        } catch (error) {
            console.error("Error loading branches:", error);
        } finally {
            runInAction(() => {
                this.isBranchesLoading = false;
            });
        }
    }

    setExistingFileRemoved(removed: boolean) {
        this.isExistingFileRemoved = removed;
        if (removed && !this.modalFile) {
            this.setErrors({ ...this.errors, file: "Please upload a report file." });
        } else {
            this.setErrors({ ...this.errors, file: undefined });
        }
    }

    setShowCancelWarning(show: boolean) {
        this.showCancelWarning = show;
    }

    markTouched(field: string) {
        this.touchedFields.add(field);
    }

    setErrors(errors: ReportFormErrors) {
        this.errors = errors;
    }

    resetModal() {
        this.modalReportType = "";
        this.modalFile = null;
        this.modalDateOfTest = "";
        this.modalFacilityName = "";
        this.modalDescription = "";
        this.modalTestSource = "";
        this.isEditMode = false;
        this.isExistingFileRemoved = false;
        this.errors = {};
        this.touchedFields = new Set();
        this.clearEditingReport();
    }

    addReport(report: UploadedReport) {
        this.rows.push(report);
    }

    removeRow(id: number) {
        this.rows = this.rows.filter((r) => r.id !== id);
    }

    setEditingReport(report: UploadedReport | null) {
        this.editingReport = report;
        if (report) {
            this.isEditMode = true;
            this.isExistingFileRemoved = false;
            this.modalReportType = report.reportType;
            this.modalFile = null;
            this.modalDateOfTest = report.dateOfTest ? formatDateForInput(report.dateOfTest) : "";
            this.modalFacilityName = report.facilityName;
            this.modalDescription = report.description || "";
            this.modalTestSource = report.testSource;
            if (this.modalTestSource === "At this hospital" && this.branchOptions.length === 0) {
                this.loadBranchOptions();
            }
        }
    }

    async loadReportDetailsAndEdit(reportId: number) {
        if (!this.patientId) {
            toast.error("Patient ID is missing");
            return;
        }

        this.setLoading(true);
        try {
            const res = await fetchPatientReportDetails(this.patientId, reportId);
            if (res.isData()) {
                const report = res.getData();

                // Map API response to UploadedReport format
                const mappedReport: UploadedReport = {
                    id: report.patientUploadedReportId,
                    appointmentId: String(report.appointmentId),
                    reportType: report.reportType || "other",
                    reportTypeLabel: TestType.fromValue(report.reportType || "other")?.label ?? report.reportType ?? "Unknown",
                    files: [],
                    dateOfTest: report.reportDoneAt ? new Date(report.reportDoneAt) : new Date(),
                    facilityName: report.reportDoneFacilityName || report.facilityName || "-",
                    description: report.description || "",
                    testSource: report.reportDoneLocation || "",
                    reportUrl: report.reportUrl || undefined,
                    fileName: report.reportOriginalName || report.reportName || "Report",
                    reportName: report.reportName || undefined,
                    branchId: report.branchId,
                    patientId: report.patientId ? String(report.patientId) : undefined,
                    visitId: report.visitId || undefined,
                    doctorId: report.doctorId || undefined,
                    reportOriginalName: report.reportOriginalName || undefined,
                };

                runInAction(() => {
                    this.setEditingReport(mappedReport);
                    this.setIsModalOpen(true);
                });
            } else {
                toast.error(res.getError()?.message || "Failed to fetch report details");
            }
        } catch (error) {
            console.error("Error loading report details:", error);
            toast.error("Failed to load report details");
        } finally {
            this.setLoading(false);
        }
    }

    clearEditingReport() {
        this.editingReport = null;
        this.isEditMode = false;
    }

    async init(appointmentId: string, patientId: string) {
        runInAction(() => {
            this.appointmentId = appointmentId;
            // Only set patientId if we have a non-empty value
            if (patientId) {
                this.patientId = String(patientId);
            }
        });

        if (!this.patientId) {
            console.warn("UploadFileStore initialized without patientId", { appointmentId });
        } else {
            console.log("UploadFileStore initialized with", { appointmentId, patientId: this.patientId });
        }

        await this.loadData();
    }

    async loadData() {
        if (!this.appointmentId) return;
        this.setLoading(true);
        try {
            const [apptRes, reportsRes] = await Promise.all([
                getApptDetails(this.appointmentId),
                fetchPatientReportsByAppointment(this.appointmentId)
            ]);

            runInAction(() => {
                if (apptRes.isData()) {
                    const details = apptRes.getData();
                    const appt: ApptListItem = {
                        apptId: details.apptId,
                        patientId: details.patientInfo.patientId,
                        patientSalutation: details.patientInfo.salutation ?? null,
                        patientName: details.patientInfo.name,
                        patientProfilePictureUrl: details.patientInfo.profilePictureUrl ?? null,
                        doctorId: details.doctorInfo.doctorId,
                        doctorSalutation: details.doctorInfo.salutation ?? null,
                        doctorFirstName: details.doctorInfo.firstName,
                        doctorLastName: details.doctorInfo.lastName ?? null,
                        doctorProfilePictureUrl: details.doctorInfo.profilePictureUrl ?? null,
                        doctorSpeciality: details.doctorInfo.speciality,
                        slotStartsAt: details.slotInfo.startsAt,
                        slotEndsAt: details.slotInfo.endsAt,
                        status: details.status,
                        derivedStatus: ApptDerivedStatus.CONFIRMED,
                        holdExpiresAt: null,
                        paymentStatus: details.paymentInfo?.status ?? null,
                        derivedPaymentStatus: details.paymentInfo?.status ? ApptDerivedPaymentStatus.PAID : ApptDerivedPaymentStatus.PENDING,
                        isFreeAppointment: details.isFreeAppointment,
                        hasMedicalRecordsToUpload: false,
                        isMedicalRecordsUploaded: false,
                        medicalRecordsStatus: MedicalRecordsStatus.NO,
                        clinicalCategoryId: details.clinicalCategory ? Number(details.clinicalCategory.clinicalCategoryId) : null,
                        clinicalCategoryName: details.clinicalCategory?.name ?? null,
                        apptTypeId: details.apptType ? Number(details.apptType.apptTypeId) : null,
                        apptTypeName: details.apptType?.name ?? null,
                        createdAt: new Date(), // Fallback as details don't have createdAt
                    };
                    this.setAppointment(appt);

                    // Fallback: If patientId was missing in init, try to get it from appointment
                    if (!this.patientId && appt.patientId) {
                        console.log("Recovered patientId from appointment details:", appt.patientId);
                        this.patientId = String(appt.patientId);
                    }
                }
                if (reportsRes.isData()) {
                    this.loadReportsFromAPI(reportsRes.getData());
                } else {
                    this.setGlobalError("Failed to load reports");
                }
            });
        } catch (error) {
            this.setGlobalError("Failed to load reports");
        } finally {
            this.setLoading(false);
        }
    }

    async handleSaveReport(onSave: () => void) {
        // Mark all fields as touched on submit
        runInAction(() => {
            ["reportType", "dateOfTest", "testSource", "facilityName", "file"].forEach(f => this.touchedFields.add(f));
        });
        logger.debug("Final submit Patient Id:", this.patientId, "Appt Id:", this.appointmentId);


        const fieldErrors = validateReportForm({
            reportType: this.modalReportType,
            dateOfTest: this.modalDateOfTest,
            testSource: this.modalTestSource,
            facilityName: this.modalFacilityName,
            isEditMode: this.isEditMode,
            file: this.modalFile,
            isExistingFileRemoved: this.isExistingFileRemoved,
        });

        this.setErrors(fieldErrors);

        if (Object.keys(fieldErrors).length > 0) {
            toast.error("Please fix the errors in the form");
            return;
        }

        // Final check for patientId
        if (!this.patientId || this.patientId === "undefined" || this.patientId === "null") {
            const recoveredId = this.appointment?.patientId;
            if (recoveredId) {
                runInAction(() => {
                    this.patientId = String(recoveredId);
                });
                console.log("Used patientId from appointment store fallback during save:", this.patientId);
            } else {
                console.error("Critical: Missing Patient ID during save", {
                    patientId: this.patientId,
                    appointmentId: this.appointmentId,
                    hasAppt: !!this.appointment
                });
                toast.error("Missing Patient ID. Cannot save report.");
                return;
            }
        }

        this.isSaving = true;

        try {
            const baseData = {
                appointmentId: this.appointmentId,
                reportType: this.modalReportType,
                dateOfTest: this.modalDateOfTest,
                facilityName: this.modalFacilityName,
                testSource: this.modalTestSource,
                description: this.modalDescription,
                branchId: facilityConfig.branchId,
                patientId: this.patientId,
            };

            let res;
            if (this.isEditMode && this.editingReport) {
                res = await uploadReportComplete(this.modalFile, {
                    ...baseData,
                    reportId: this.editingReport.id,
                    existingReportUrl: this.editingReport.reportUrl,
                    existingReportName: this.editingReport.reportName,
                    existingReportOriginalName: this.editingReport.reportOriginalName,
                    visitId: this.editingReport.visitId,
                    doctorId: this.editingReport.doctorId,
                });
            } else {
                res = await uploadReportComplete(this.modalFile!, baseData);
            }

            if (!res.isData()) {
                toast.error(res.getError()?.message || "Failed to save report");
            } else {
                toast.success(this.isEditMode ? "Report updated successfully" : "Report uploaded successfully");
                onSave();
                this.resetModal();
                this.setIsModalOpen(false);
            }
        } catch (error) {
            console.error("Upload error:", error);
            toast.error("Unexpected error occurred. Please try again.");
        } finally {
            runInAction(() => {
                this.isSaving = false;
            });
        }
    }

    async openReport(reportId: number) {
        try {
            const blob = await viewLabReport(reportId);
            const fileUrl = URL.createObjectURL(blob);
            window.open(fileUrl, "_blank");
            setTimeout(() => URL.revokeObjectURL(fileUrl), 10000);
        } catch (error) {
            console.error("Failed to open report", error);
            toast.error("Failed to open report");
        }
    }

    async removeRowFromServer(id: number): Promise<boolean> {
        const res = await deletePatientUploadedReport(id);

        if (res.isError()) {
            this.setGlobalError(res.getError()?.message || "Failed to delete report");
            return false;
        }

        this.removeRow(id);
        toast.success("Report deleted successfully");
        return true;
    }

    loadReportsFromAPI(apiReports: any[]) {
        this.rows = apiReports.map((report) => {
            const id = report.patientUploadedReportId ?? report.id;
            const appointmentId = report.appointmentId != null ? String(report.appointmentId) : "";

            const reportUrl = report.reportUrl ?? report.fileUrl ?? undefined;
            const fileName = report.reportOriginalName || report.fileName || report.reportName || "Report";

            const rawDate = report.reportDoneAt ?? report.uploadDate;
            const dateOfTest = rawDate instanceof Date ? rawDate : (rawDate ? new Date(rawDate) : new Date());

            const reportType = report.reportType ?? "other";
            const reportTypeLabel = TestType.fromValue(reportType)?.label ?? reportType ?? "Unknown";

            return {
                id,
                appointmentId,
                reportType,
                reportTypeLabel,
                files: [],
                dateOfTest,
                facilityName: report.facilityName || "-",
                description: report.description || "",
                testSource: report.reportDoneLocation || "",
                reportUrl,
                fileName,
                reportName: report.reportName || undefined,
                branchId: report.branchId ?? undefined,
                patientId: report.patientId ?? undefined,
                visitId: report.visitId ?? undefined,
                doctorId: report.doctorId ?? undefined,
                reportOriginalName: report.reportOriginalName || undefined,
            } as UploadedReport;
        });
    }
}
