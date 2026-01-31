import { makeObservable, observable, action } from "mobx";

export interface DiagnosisRow {
    id: string;
    diagnosis: string;
    diagnosisName?: string;
    icd: string;
    status: 'CLINICAL' | 'CONFIRMED';
    plan: string;
    notes: string;
    newPlan?: string;
    newNotes?: string;
    newStatus?: 'CLINICAL' | 'CONFIRMED';
    action?: string;
}

export class GynacDiagnosisStore {
    diagnosisRows: DiagnosisRow[] = [];
    activeDiagnoses: DiagnosisRow[] = [];
    previousDiagnoses: DiagnosisRow[] = [];

    // Entity IDs for Update Operations
    diagnosisEntityIds: Map<string, number> = new Map(); // diagnosis row id -> visitDiagnosisId
    diagnosisFollowupIds: Map<string, number> = new Map(); // active diagnosis row id -> diagnosisFollowupId

    constructor() {
        makeObservable(this, {
            diagnosisRows: observable,
            activeDiagnoses: observable,
            previousDiagnoses: observable,
            addDiagnosisRow: action,
            removeDiagnosisRow: action,
            updateDiagnosisRow: action,
            clearAllDiagnoses: action,
            saveDiagnoses: action,
            updateActiveDiagnosisRow: action,
        });
    }

    addDiagnosisRow(diagnosis = "", icd = "") {
        this.diagnosisRows.push({
            id: crypto.randomUUID(),
            diagnosis,
            icd,
            status: 'CLINICAL',
            plan: "",
            notes: ""
        });
    }

    removeDiagnosisRow(id: string) {
        this.diagnosisRows = this.diagnosisRows.filter(r => r.id !== id);
    }

    updateDiagnosisRow(id: string, field: keyof DiagnosisRow, value: any) {
        const row = this.diagnosisRows.find(r => r.id === id);
        if (row) {
            if (field === 'status' && (value !== 'CLINICAL' && value !== 'CONFIRMED')) return;
            (row as any)[field] = value;
        }
    }

    clearAllDiagnoses() {
        this.diagnosisRows = [];
    }

    saveDiagnoses() {
        // Add new diagnoses to active
        if (this.diagnosisRows.length > 0) {
            this.activeDiagnoses = [...this.activeDiagnoses, ...this.diagnosisRows];
            this.diagnosisRows = [];
        }
    }

    updateActiveDiagnosisRow(id: string, field: keyof DiagnosisRow, value: any) {
        const row = this.activeDiagnoses.find(r => r.id === id);
        if (row) {
            if (field === 'status' && (value === 'CLINICAL' || value === 'CONFIRMED')) {
                row.status = value;
            } else {
                (row as any)[field] = value;
            }
        }
    }
}
