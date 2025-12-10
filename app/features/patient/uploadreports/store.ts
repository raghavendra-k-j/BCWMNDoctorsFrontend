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

  constructor() {
    makeObservable(this, {
      appointment: observable,
      rows: observable,
      globalError: observable,
      isLoading: observable,
      setAppointment: action,
      addReport: action,
      removeRow: action,
      setGlobalError: action,
      setLoading: action,
      loadReportsFromAPI: action,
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

  /**
   * Load existing reports from API response
   */
  loadReportsFromAPI(apiReports: PatientUploadedReportResponse[]) {
    this.rows = apiReports.map((report) => {
      const reportTypeLabel =
        reportTypeLabels[report.reportType] || report.reportType;

      // Extract filename from URL
      const fileName = report.reportUrl.split("/").pop() || "Unknown file";

      // Format date for display - keep yyyy-mm-dd
      const dateOfTest = report.reportDoneAt instanceof Date
        ? report.reportDoneAt.toISOString().split("T")[0]
        : new Date(String(report.reportDoneAt)).toISOString().split("T")[0];

      return {
        id: report.patientUploadedReportId,
        appointmentId: String(report.appointmentId),
        reportType: report.reportType,
        reportTypeLabel,
        files: [], // We don't have File objects for existing reports
        dateOfTest: new Date(dateOfTest),
        facilityName: report.reportDoneFacilityName,
        description: report.description || "",
        testSource: report.reportDoneLocation ? "internal" : "external",
        reportUrl: report.reportUrl,
        fileName,
      } as UploadedReport;
    });
  }
}
