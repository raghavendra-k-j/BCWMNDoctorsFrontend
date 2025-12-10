// src/pages/upload-file/store.ts

import { makeObservable, observable, action } from "mobx";
import type { ApptListItem } from "@/domain/patients/appointments/models/appointszod";

export interface UploadedReport {
  id: number;
  appointmentId: string;
  reportType: string;
  reportTypeLabel: string;
  files: File[];
  dateOfTest: string;
  facilityName: string;
  description: string;
  testSource: "internal" | "external";
  reportUrl?: string; // URL returned from backend
}

export class UploadFileStore {
  appointment: ApptListItem | null = null;
  rows: UploadedReport[] = [];
  globalError: string = "";

  constructor() {
    makeObservable(this, {
      appointment: observable,
      rows: observable,
      globalError: observable,
      setAppointment: action,
      addReport: action,
      removeRow: action,
      setGlobalError: action,
    });
  }

  setAppointment(appt: ApptListItem | null) {
    this.appointment = appt;
  }

  setGlobalError(msg: string) {
    this.globalError = msg;
  }

  addReport(report: UploadedReport) {
    this.rows.push(report);
  }

  removeRow(id: number) {
    this.rows = this.rows.filter((r) => r.id !== id);
  }
}