import { makeObservable, observable, action } from "mobx";
import type { Appointment } from "@/domain/patients/appointments/models/appointment_model";

export class UploadFileStore {
    appointment: Appointment | null = null;

    rows: { id: number; reportType: string; files: File[] }[] = [
        { id: 1, reportType: "", files: [] },
    ];

    constructor() {
        makeObservable(this, {
            appointment: observable,
            rows: observable,

            setAppointment: action,
            addRow: action,
            removeRow: action,
            setReportType: action,
            setRowFiles: action,
        });
    }

    setAppointment(appt: Appointment | null) {
        this.appointment = appt;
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

    setRowFiles(id: number, files: File[]) {
        this.rows = this.rows.map((row) =>
            row.id === id ? { ...row, files } : row
        );
    }
}
