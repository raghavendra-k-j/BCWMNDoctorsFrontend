import { makeObservable, observable, action, computed, runInAction } from "mobx";
import { buildAdviceValidator } from "@/domain/validation/gynac-validations";
import type { DiagnosisCondition } from "../../../../api/models/gynac-models/diagnosis-search-schema";
import { DiagnosisService } from "@/features/admin/patientmgmt/api/services/gynac-services/diagnosis-service";
import { GynacService } from "@/features/admin/patientmgmt/api/services/gynac-services/services";
import { FieldState } from "@/ui/forms/field-state";
import { logger } from "@/core/utils/logger";

export interface DiagnosisRow {
    id: string;
    visitDiagnosisId?: number;
    diagnosis: string;
    diagnosisName?: string;
    icd: string;
    status: 'CLINICAL' | 'CONFIRMED' | null;
    plan: string;
    notes: FieldState<string>;
    newPlan?: string;
    newNotes: FieldState<string>;
    newStatus?: 'CLINICAL' | 'CONFIRMED' | '';
    action?: string;
    diagCode?: number;
    error?: string;
}

export class GynacDiagnosisStore {
    diagnosisRows: DiagnosisRow[] = [];
    activeDiagnoses: DiagnosisRow[] = [];
    previousDiagnoses: DiagnosisRow[] = [];
    conditions: DiagnosisCondition[] = [];

    // Entity IDs for Update Operations
    diagnosisEntityIds: Map<string, number> = new Map(); // diagnosis row id -> visitDiagnosisId
    diagnosisFollowupIds: Map<number, number> = new Map(); // visitDiagnosisId -> diagnosisFollowupId (from visit-details GET)
    activeDiagnosisVisitIds: Map<string, number> = new Map(); // active diagnosis row id -> visitDiagnosisId (from active diagnosis api)

    constructor() {
        makeObservable(this, {
            diagnosisRows: observable,
            activeDiagnoses: observable,
            previousDiagnoses: observable,
            conditions: observable,
            addDiagnosisRow: action,
            removeDiagnosisRow: action,
            updateDiagnosisRow: action,
            clearAllDiagnoses: action,
            saveDiagnoses: action,
            updateActiveDiagnosisRow: action,
            loadConditions: action,
            hasAdviceErrors: computed,
        });
        this.loadConditions();
    }

    async loadConditions() {
        try {
            const result = await DiagnosisService.searchConditions("Gynae", "Diagnosis");
            if (result.isData()) {
                runInAction(() => {
                    this.conditions = result.getData();
                });
            }
        } catch (error) {
            logger.error("Failed to load diagnosis conditions", error);
        }
    }

    get hasAdviceErrors() {
        return this.diagnosisRows.some(r => r.notes.hasError) ||
            this.activeDiagnoses.some(r => r.newNotes.hasError);
    }

    addDiagnosisRow(diagnosis = "", icd = "", diagCode = 0) {
        this.diagnosisRows.push({
            id: crypto.randomUUID(),
            visitDiagnosisId: 0,
            diagCode: diagCode,
            diagnosis,
            diagnosisName: diagnosis,
            icd,
            status: null,
            plan: "",
            notes: new FieldState<string>("", { validator: buildAdviceValidator() }),
            newNotes: new FieldState<string>("", { validator: buildAdviceValidator() }),
        });
    }

    removeDiagnosisRow(id: string) {
        this.diagnosisRows = this.diagnosisRows.filter(r => r.id !== id);
    }

    async removeDiagnosisRowAsync(id: string, patientId: string) {
        const row = this.diagnosisRows.find(r => r.id === id);
        if (row && row.visitDiagnosisId) {
            try {
                const resp = await GynacService.deleteDiagnosis(patientId, row.visitDiagnosisId);
                if (resp.isData()) {
                    runInAction(() => {
                        this.removeDiagnosisRow(id);
                    });
                    return { success: true };
                } else {
                    return { success: false, error: "Failed" };
                }
            } catch (e) {
                return { success: false, error: "Failed" };
            }
        } else {
            this.removeDiagnosisRow(id);
            return { success: true };
        }
    }

    // AFTER
    updateDiagnosisRow(id: string, field: keyof DiagnosisRow, value: any) {
        const row = this.diagnosisRows.find(r => r.id === id);
        if (row) {
            if (field === 'status' && (value !== 'CLINICAL' && value !== 'CONFIRMED' && value !== null)) return;

            if (field === 'notes' && row.notes instanceof FieldState) {
                row.notes.set(value);
            } else {
                (row as any)[field] = value;
                // Clear error message when user starts typing
                if (field === 'diagnosis' || field === 'diagnosisName') {
                    row.error = undefined;
                }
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
            } else if (field === 'newNotes' && row.newNotes instanceof FieldState) {
                row.newNotes.set(value);
            } else {
                (row as any)[field] = value;
            }
        }
    }

    //payload for new diagnosis
    getDiagnosisPayload(patientId: string, visitId: number) {
        return this.diagnosisRows.map(row => ({
            visitDiagnosisId: row.visitDiagnosisId || null,
            patientId,
            visitId: visitId || null,
            diagCode: row.diagCode || 0,
            visitType: "Gynae",
            icdCode: row.icd,
            diagnosisName: row.diagnosisName || row.diagnosis,
            diagnosisInitialStatus: row.status,
            diagnosisTreatment: row.plan,
            //removed the ids active
            diagnosisFinalStatus: "", // Default for new diagnosis
            diagnosisFinalVisitId: null,
            notes: row.notes.value,

        }));
    }

    getFollowUpPayload(patientId: string, visitId: number, isEdit: boolean = false) {
        // Always send follow-up payload for every active diagnosis row.
        // Do NOT hardcode "ACTIVE" as diagnosisStatus; only send explicit
        // statuses when user has selected a terminal state.
        return this.activeDiagnoses.map(d => {
            const visitDiagnosisId = this.activeDiagnosisVisitIds.get(d.id) ?? d.visitDiagnosisId ?? null;

            // In Add mode, diagnosisFollowupId must be null as we are creating new follow-up records.
            // In Edit mode, we must provide the ID of the follow-up record for this visit to update it.
            const diagnosisFollowupId = isEdit
                ? (visitDiagnosisId !== null ? (this.diagnosisFollowupIds.get(visitDiagnosisId) ?? null) : null)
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
                diagnosisStatus: (d.action && d.action.toLowerCase().includes('resolved'))
                    ? 'RESOLVED'
                    : (d.action && d.action.toLowerCase().includes('ruled'))
                        ? 'Ruled-Out'
                        : (d.action && d.action.toLowerCase().includes('active'))
                            ? 'ACTIVE'
                            : null,
                treatment: d.newPlan || "",
                notes: d.newNotes.value || ""
            };
        });
    }
    //endregion
    //endregion
}

