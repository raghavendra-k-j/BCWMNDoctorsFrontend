import { makeObservable, observable, action } from "mobx";
import type { ApptListItem } from "@/domain/patients/appointments/models/appointszod";
import type { PatientUploadedReportResponse } from "@/domain/patients/reports_upload/models/model";

import { REPORT_TYPE_LABELS } from "@/domain/patients/reports_upload/constants/reportconstants";
import { deletePatientUploadedReport } from "@/domain/patients/reports_upload/services/services";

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
    branchId?: number;
    patientId?: number;
    visitId?: number;
    doctorId?: number;
    reportOriginalName?: string;
}

export class UploadFileStore {
    appointment: ApptListItem | null = null;
    rows: UploadedReport[] = [];
    globalError: string = "";
    isLoading: boolean = false;
    editingReport: UploadedReport | null = null;

    constructor() {
        makeObservable(this, {
            appointment: observable,
            rows: observable,
            globalError: observable,
            isLoading: observable,
            editingReport: observable,

            setAppointment: action,
            addReport: action,
            removeRow: action,
            setGlobalError: action,
            setLoading: action,
            loadReportsFromAPI: action,
            setEditingReport: action,
            clearEditingReport: action,
        });
    }

    setAppointment(appt: ApptListItem | null) {
        this.appointment = appt;
    }

    setGlobalError(msg: string) {
        this.globalError = msg;
    }

    setLoading(loading: boolean) {
        this.isLoading = loading;
    }

    addReport(report: UploadedReport) {
        this.rows.push(report);
    }

    removeRow(id: number) {
        this.rows = this.rows.filter((r) => r.id !== id);
    }

    setEditingReport(report: UploadedReport | null) {
        this.editingReport = report;
    }

    clearEditingReport() {
        this.editingReport = null;
    }

    async removeRowFromServer(id: number): Promise<boolean> {
        const res = await deletePatientUploadedReport(id);

        if (res.isError()) {
            this.setGlobalError(res.getError()?.message || "Failed to delete report");
            return false;
        }

        this.removeRow(id);
        return true;
    }

    loadReportsFromAPI(apiReports: any[]) {
        this.rows = apiReports.map((report) => {
            const id = report.patientUploadedReportId ?? report.id;
            const appointmentId =
                report.appointmentId != null ? String(report.appointmentId) : "";

            const reportUrl = report.reportUrl ?? report.fileUrl ?? undefined;
            const fileNameFromUrl = reportUrl
                ? String(reportUrl).split("/").pop()
                : undefined;
            const fileName = report.fileName ?? fileNameFromUrl ?? undefined;

            const rawDate =
                report.reportDoneAt ?? report.uploadDate ?? report.reportDoneAt;
            const dateOfTest =
                rawDate instanceof Date ? rawDate : rawDate ? new Date(rawDate) : new Date();

            const reportType = report.reportType ?? "other";
            const reportTypeLabel =
                REPORT_TYPE_LABELS[reportType] ?? reportType ?? "Unknown";

            return {
                id,
                appointmentId,
                reportType,
                reportTypeLabel,
                files: [],
                dateOfTest,
                facilityName: report.facilityName || "-",
                description: report.description || "",
                testSource: report.reportDoneLocation || "external",
                reportUrl,
                fileName,
                branchId: report.branchId ?? undefined,
                patientId: report.patientId ?? undefined,
                visitId: report.visitId ?? undefined,
                doctorId: report.doctorId ?? undefined,
                reportOriginalName: report.reportOriginalName || undefined,
            } as UploadedReport;
        });
    }
}
