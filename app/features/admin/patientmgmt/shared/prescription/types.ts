import type { FieldState } from "@/ui/forms/field-state";

export interface PrescriptionRow {
    id: number | null;
    medicineName: FieldState<string>;
    medIntakeTiming: FieldState<string>;
    dose: FieldState<string>;
    frequency: FieldState<string>;
    duration: FieldState<string>;
    durationValue: FieldState<string>;
    durationUnit: FieldState<string>;
    routeOfAdministration: FieldState<string>;
    instructions: FieldState<string>;
    isCurrentMedication?: boolean;
}

export interface PrescriptionData {
    id?: number | null;
    presscriptionId?: number | null;
    patientId?: string;
    visitId?: number | null;
    medName: string;
    dose: string;
    medIntakeTiming: string;
    frequency: string;
    duration: string;
    instructions: string;
    routeOfAdministration?: string | null;
    isCurrentMedication?: boolean;
    visitType?: string;
    noteId?: number;
    url?: string;
    visitDate?: string | null;
}

export interface QueuedPrescription {
    id: number
    medName: string
    dose: string
    medIntakeTiming: string
    frequency: string
    duration: string
    instructions: string
    routeOfAdministration?: string | null
    source: 'voice' | 'manual'
}
