// src/pages/upload-file/store.ts
import { makeObservable, observable, action } from "mobx";
import type { ApptListItem } from "@/domain/patients/appointments/models/appointszod";
import type { PatientUploadedReportResponse } from "@/domain/patients/reports_upload/models/model";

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
  // Fields needed for update
  branchId?: number;
  patientId?: number;
  visitId?: number;
  doctorId?: number;
}

const reportTypeLabels: Record<string, string> = {
  test: "Test Report",
  scan: "Scan Report",
  other: "Other",
};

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

  /**
   * Load existing reports from API response
   */
loadReportsFromAPI(apiReports: PatientUploadedReportResponse[]) {
  this.rows = apiReports.map((report) => {
    // Safe reportTypeLabel
    const reportTypeLabel =
      report.reportType && reportTypeLabels[report.reportType]
        ? reportTypeLabels[report.reportType]
        : report.reportType || "Unknown";

    // Safe fileName
    const fileName =
      report.reportUrl && report.reportUrl.length > 0
        ? report.reportUrl.split("/").pop() || "Unknown file"
        : "Unknown file";

    // Safe dateOfTest
    const dateOfTest =
      report.reportDoneAt instanceof Date
        ? report.reportDoneAt
        : report.reportDoneAt
        ? new Date(report.reportDoneAt)
        : null;

    return {
      id: report.patientUploadedReportId,
      appointmentId: String(report.appointmentId),
      reportType: report.reportType || "other",
      reportTypeLabel,
      files: [],
      dateOfTest: dateOfTest || new Date(), // fallback to today if null
      facilityName: report.reportDoneFacilityName || "-",
      description: report.description || "",
      testSource: report.reportDoneLocation || "external",
      reportUrl: report.reportUrl || "",
      fileName,
      branchId: report.branchId,
      patientId: report.patientId || undefined,
      visitId: report.visitId || undefined,
      doctorId: report.doctorId || undefined,
    } as UploadedReport;
  });
}

}