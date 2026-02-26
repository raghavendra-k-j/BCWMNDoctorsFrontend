import { makeObservable, observable, action } from "mobx";

export interface DiagnosisRow {
    id: string;
    visitDiagnosisId?: number;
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
    diagId?: number; // Added
}

export class GynacDiagnosisStore {
    diagnosisRows: DiagnosisRow[] = [];
    activeDiagnoses: DiagnosisRow[] = [];
    previousDiagnoses: DiagnosisRow[] = [];

    // Entity IDs for Update Operations
    diagnosisEntityIds: Map<string, number> = new Map(); // diagnosis row id -> visitDiagnosisId
    diagnosisFollowupIds: Map<number, number> = new Map(); // visitDiagnosisId -> diagnosisFollowupId (from visit-details GET)
    activeDiagnosisVisitIds: Map<string, number> = new Map(); // active diagnosis row id -> visitDiagnosisId (from active diagnosis api)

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

    addDiagnosisRow(diagnosis = "", icd = "", diagId = 0) {
        this.diagnosisRows.push({
            id: crypto.randomUUID(),
            visitDiagnosisId: 0,
            diagId: diagId,
            diagnosis,
            diagnosisName: diagnosis,
            icd,
            status: 'CLINICAL',
            plan: "",
            notes: "",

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
            // Sync diagnosisName if diagnosis is updated
            if (field === 'diagnosis') {
                row.diagnosisName = value;
            }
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
    //region Payload Methods
    //region Payload Methods
    getDiagnosisPayload(patientId: string, visitId: number) {
        return this.diagnosisRows.map(row => ({
            visitDiagnosisId: row.visitDiagnosisId || null,
            patientId,
            visitId: visitId || null,
            diagId: row.diagId || 0,
            visitType: "Gynae",
            icdCode: row.icd,
            diagnosisName: row.diagnosisName || row.diagnosis,
            diagnosisInitialStatus: row.status,
            diagnosisTreatment: row.plan,
            // Let backend decide default final status; only send when explicitly set elsewhere.
            diagnosisFinalStatus: undefined,
            diagnosisFinalVisitId: null,
            notes: row.notes,

        }));
    }

    getFollowUpPayload(patientId: string, visitId: number) {
        // Always send follow-up payload for every active diagnosis row.
        // Do NOT hardcode "ACTIVE" as diagnosisStatus; only send explicit
        // statuses when user has selected a terminal state.
        return this.activeDiagnoses.map(d => {
            const visitDiagnosisId = this.activeDiagnosisVisitIds.get(d.id) ?? d.visitDiagnosisId ?? null;
            const diagnosisFollowupId =
                visitDiagnosisId !== null && visitDiagnosisId !== undefined
                    ? (this.diagnosisFollowupIds.get(visitDiagnosisId) ?? null)
                    : null;

            let diagnosisStatus: string | undefined;
            if (d.action && d.action.toLowerCase().includes('resolved')) {
                diagnosisStatus = 'RESOLVED';
            } else if (d.action && d.action.toLowerCase().includes('ruled')) {
                diagnosisStatus = 'Ruled-Out';
            } else {
                diagnosisStatus = undefined;
            }

            return {
                diagnosisFollowupId,
                patientId,
                visitDiagnosisId,
                visitId: visitId || null,
                visitType: "Gynae",
                initialOrigin: d.newStatus || d.status,
                diagnosisStatus,
                treatment: d.newPlan || "",
                notes: d.newNotes || ""
            };
        });
    }
    //endregion
    //endregion
}

