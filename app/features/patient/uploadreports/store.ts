// src/pages/upload-file/store.ts
import { makeObservable, observable, action } from "mobx";
import type { Appointment } from "@/domain/patients/appointments/models/appointment_model";

import { validateCompleteRow } from "@/domain/validation/report-upload-validation";

export class UploadFileStore {
  appointment: Appointment | null = null;

  rows: { id: number; reportType: string; files: File[] }[] = [
    { id: 1, reportType: "", files: [] },
  ];

  reportTypeErrors: Record<number, string[]> = {};
  fileErrors: Record<number, string[]> = {};
  globalError: string = "";

  constructor() {
    makeObservable(this, {
      appointment: observable,
      rows: observable,
      reportTypeErrors: observable,
      fileErrors: observable,
      globalError: observable,

      setAppointment: action,
      addRow: action,
      removeRow: action,
      setReportType: action,
      addFilesToRow: action,
      removeFileFromRow: action,

      validateRow: action,
      validateAllRows: action,
      safeAddRow: action,
      setGlobalError: action,
    });
  }

  setAppointment(appt: Appointment | null) {
    this.appointment = appt;
  }

  setGlobalError(msg: string) {
    this.globalError = msg;
  }

  addRow() {
    this.rows.push({
      id: Date.now(),
      reportType: "",
      files: [],
    });
  }

  removeRow(id: number) {
    this.rows = this.rows.filter((r) => r.id !== id);
  }

  setReportType(id: number, value: string) {
    this.rows = this.rows.map((row) =>
      row.id === id ? { ...row, reportType: value } : row
    );
  }

  addFilesToRow(id: number, newFiles: File[]) {
    const row = this.rows.find((r) => r.id === id);
    if (row) {
      row.files = [...row.files, ...newFiles];
    }
  }

  removeFileFromRow(id: number, fileIndex: number) {
    const row = this.rows.find((r) => r.id === id);
    if (row) {
      row.files.splice(fileIndex, 1);
    }
  }

  // ------------------------------------------
  // VALIDATION
  // ------------------------------------------
  validateRow(rowId: number): boolean {
    const row = this.rows.find((r) => r.id === rowId);
    if (!row) return false;

    const result = validateCompleteRow(row.reportType, row.files);

    this.reportTypeErrors[rowId] = result.reportTypeErrors;
    this.fileErrors[rowId] = result.fileErrors;

    return result.isValid;
  }

  validateAllRows(): boolean {
    if (this.rows.length === 0) {
      this.globalError = "Please add at least one report row.";
      return false;
    }

    const allValid = this.rows.every((r) => this.validateRow(r.id));

    if (!allValid) {
      this.globalError = "Fix errors before uploading.";
      return false;
    }

    this.globalError = "";
    return true;
  }

  // Add new row only if last row is valid
  safeAddRow() {
    if (this.rows.length > 0) {
      const lastRow = this.rows[this.rows.length - 1];
      if (!this.validateRow(lastRow.id)) {
        this.globalError = "Complete the previous row before adding a new one.";
        return;
      }
    }

    this.globalError = "";
    this.addRow();
  }
}
