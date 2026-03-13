import { action, computed, observable } from "mobx";
import type { GynacAddStore } from "./gynac-add-store";
import type { VisitHeaderReq } from "../../../api/models/gynac-models/visit-header-req";
import type { ExaminationReq } from "../../../api/models/gynac-models/examination-req";
import type { GynaecologyReq } from "../../../api/models/gynac-models/gynaecology-req";
import type { PrescriptionReq } from "../../../api/models/gynac-models/prescription-req";
import type { InvestigationReq } from "../../../api/models/gynac-models/investigation-req";
import type { DiagnosisReq } from "../../../api/models/gynac-models/diagnosis-req";
import type { DiagnosisFollowUpReq } from "../../../api/models/gynac-models/diagnosis-followup-schema";
import type { MedicalHistoryData } from "../../../api/models/gynac-models/medical-history-data";

export class GynacPayloadBuilder {
    constructor(private store: GynacAddStore) { }

    get examinationReqPayload(): ExaminationReq {
        const pId = this.store.currentPatientId || this.visitHeaderReqPayload.patientId;

        if (!pId) {
            throw new Error("Patient ID is missing for Examination Payload");
        }

        return {
            ...this.store.examinationReqPayloadBase,
            visitId: this.store.currentVisitId || null,
            visitType: "Gynae",
            patientId: pId
        };
    }

    get visitHeaderReqPayload(): VisitHeaderReq {
        // Extract branchId - handle number, string, and object cases
        let branchId: number | null = null;
        const branchValue = this.store.branch.value;

        if (branchValue) {
            if (typeof branchValue === 'number') {
                branchId = branchValue;
            } else if (typeof branchValue === 'string') {
                const parsed = parseInt(branchValue);
                branchId = !isNaN(parsed) ? parsed : null;
            } else if (typeof branchValue === 'object' && 'branchId' in branchValue) {
                const objBranchId = (branchValue as any).branchId;
                // Handle branchId as string or number
                if (typeof objBranchId === 'number') {
                    branchId = objBranchId;
                } else if (typeof objBranchId === 'string') {
                    const parsed = parseInt(objBranchId);
                    branchId = !isNaN(parsed) ? parsed : null;
                }
            }
        }

        return {
            visitHeaderId: this.store.visitHeaderId || null,
            facilityId: null,
            branchId: branchId,
            patientId: this.store.currentPatientId,
            consultationMode: this.store.consultationMode.value,
            seenBy: this.store.sessionStore.adminUser?.userId ? parseInt(this.store.sessionStore.adminUser.userId) : null,
            visitId: this.store.currentVisitId || null,
            //added id for parentVisitId 7-3-2026
            parentVisitId: this.store.parentVisitId || null,
            visitType: "Gynae",
            visitCategory: this.store.visitCategory.value || "Normal",
            visitDate: this.store.visitDate.value ? this.store.visitDate.value.toISOString().split('T')[0] : new Date().toISOString().split('T')[0],

            visitTime: this.store.visitTime.value,
            advice: this.store.advice.value,
            followUpDate: this.store.followUpDate.value ? this.store.followUpDate.value.toISOString().split('T')[0] : undefined,
            doctorPrivateNotes: this.store.doctorPrivateNotes.value,
            followUpMode: this.store.nextVisitMode.value,
            followUpInstructions: this.store.instructionsForNextVisit.value
        };
    }

    get gynaecologyReqPayload(): GynaecologyReq {
        return {
            ...this.store.gynaecologyReqPayloadBase,
            patientId: this.store.currentPatientId,
            visitId: this.store.currentVisitId || null
        };
    }

    /**
     * Maps the list of prescriptions from the store into the PrescriptionReq format
     * required by the Gynae visit API.
     */
    get prescriptionReqListPayload(): PrescriptionReq[] {
        return this.store.prescriptionStore.prescriptionsList
            .filter(p => !p.isCurrentMedication)
            .map(p => ({
                id: p.id || null,
                patientId: this.store.currentPatientId,
                doctorId: null,
                visitId: this.store.currentVisitId || null,
                visitType: "Gynae",
                noteId: null,
                visitDate: this.store.visitDate.value ? this.store.visitDate.value.toISOString() : new Date().toISOString(),
                medName: p.medicineName.value,
                dose: p.dose.value,
                frequency: p.frequency.value,
                duration: p.duration.value,
                instructions: p.instructions.value,
                url: "",
                medIntakeTiming: p.medIntakeTiming.value,
                isCurrentMedication: false,
            }));
    }

    get investigationReqListPayload(): InvestigationReq[] {
        const list: InvestigationReq[] = [];
        if (this.store.labTest.value || this.store.scans.value) {
            list.push({
                id: this.store.investigationIds.get(0) || null,
                patientId: this.store.currentPatientId,
                doctorId: null,
                noteId: null,
                prescribedAt: new Date().toISOString(),
                test: this.store.labTest.value,
                scans: this.store.scans.value,
                doctorPresUrl: "",
                testUpdatedStatus: "Pending",
                scanUpdatedStatus: "Pending"
            });
        }
        return list;
    }

    get diagnosisReqListPayload(): DiagnosisReq[] {
        return this.store.diagnosisRows.map(row => ({
            visitDiagnosisId: this.store.diagnosisStore.diagnosisEntityIds.get(row.id) || row.visitDiagnosisId || null,
            patientId: this.store.currentPatientId,
            visitId: this.store.currentVisitId || null,
            visitType: "Gynae",
            diagnosisName: row.diagnosis,
            icdCode: row.icd,
            diagnosisInitialStatus: row.status,
            diagnosisTreatment: row.plan,
            diagnosisFinalStatus: row.action || null,
            diagnosisFinalVisitId: null,
            diagnosisResolvedDate: row.action === 'Resolved' ? new Date().toISOString().split('T')[0] : undefined,
            notes: row.notes
        }));
    }

    get diagnosisFollowUpReqListPayload(): DiagnosisFollowUpReq[] {
        return this.store.activeDiagnoses.map(row => {
            // diagnosisFollowupId is mapped from visit-details GET by visitDiagnosisId (not row.id)
            const visitDiagnosisId = this.store.diagnosisStore.activeDiagnosisVisitIds.get(row.id) || row.visitDiagnosisId || null;
            const existingFollowupId =
                visitDiagnosisId !== null && visitDiagnosisId !== undefined
                    ? (this.store.diagnosisStore.diagnosisFollowupIds.get(visitDiagnosisId) ?? null)
                    : null;

            return {
                diagnosisFollowupId: existingFollowupId,
                patientId: this.store.currentPatientId,
                visitDiagnosisId: visitDiagnosisId,
                visitId: this.store.currentVisitId || null,
                initialOrigin: row.newStatus || null,
                diagnosisStatus: row.action || null,
                treatment: row.newPlan || "",
                notes: row.newNotes || "",
                visitType: "Gynae"
            };
        });
    }

    // get medicalHistoryDataListPayload(): MedicalHistoryData[] {
    //     return this.store.medicalHistoryDataList.map(i => ({
    //         ...i,
    //         visitType: "Gynae",
    //         medicalHistoryDataId: i.medicalHistoryDataId || null,
    //         facilityId: null,
    //         branchId: null,
    //         pregnancyNo: null,
    //         medicalHistoryMasterId: null,
    //         patientId: this.store.currentPatientId,
    //         visitId: this.store.currentVisitId || null
    //     } as MedicalHistoryData));
    // }
}
