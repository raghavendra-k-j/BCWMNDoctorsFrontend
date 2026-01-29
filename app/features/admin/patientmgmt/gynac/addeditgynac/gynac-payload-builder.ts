import { action, computed, observable } from "mobx";
import type { GynacAddStore } from "./store";
import type {
    VisitHeaderReq,
    ExaminationReq,
    GynaecologyReq,
    PrescriptionReq,
    InvestigationReq,
    DiagnosisReq,
    DiagnosisFollowUpReq,
    MedicalHistoryData
} from "../api/model-schema";

export class GynacPayloadBuilder {
    constructor(private store: GynacAddStore) { }

    get examinationReqPayload(): ExaminationReq {
        const pId = this.store.currentPatientId || this.visitHeaderReqPayload.patientId;

        if (!pId) {
            throw new Error("Patient ID is missing for Examination Payload");
        }

        return {
            ...this.store.examinationReqPayloadBase,
            visitId: this.store.currentVisitId,
            visitType: this.store.visitType.value || "GYNAEcologicalVisit",
            patientId: pId
        };
    }

    get visitHeaderReqPayload(): VisitHeaderReq {
        return {
            visitHeaderId: this.store.visitHeaderId || 0,
            facilityId: 0,
            branchId: this.store.branch.value || 0,
            patientId: this.store.currentPatientId,
            appointmentId: 0,
            consultationMode: this.store.consultationMode.value,
            seenBy: this.store.sessionStore.adminUser?.userId ? parseInt(this.store.sessionStore.adminUser.userId) : null,
            visitId: this.store.currentVisitId,
            visitType: this.store.visitType.value,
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
            visitId: this.store.currentVisitId
        };
    }

    get prescriptionReqListPayload(): PrescriptionReq[] {
        return this.store.prescriptionStore.prescriptionsList.map(p => ({
            id: p.id || 0,
            patientId: this.store.currentPatientId,
            doctorId: 0,
            visitId: this.store.currentVisitId,
            visitType: this.store.visitType.value,
            noteId: 0,
            visitDate: this.store.visitDate.value ? this.store.visitDate.value.toISOString() : new Date().toISOString(),
            medName: p.medicineName.value,
            dose: p.dose.value,
            frequency: p.frequency.value,
            duration: p.duration.value,
            instructions: p.instructions.value,
            url: "",
            medIntakeTiming: p.medIntakeTiming.value,
        }));
    }

    get investigationReqListPayload(): InvestigationReq[] {
        const list: InvestigationReq[] = [];
        if (this.store.labTest.value || this.store.scans.value) {
            list.push({
                id: this.store.investigationIds.get(0) || 0,
                patientId: this.store.currentPatientId,
                doctorId: 0,
                noteId: 0,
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
            visitDiagnosisId: this.store.diagnosisStore.diagnosisEntityIds.get(row.id) || 0,
            patientId: this.store.currentPatientId,
            visitId: this.store.currentVisitId,
            visitType: this.store.visitType.value,
            diagnosisName: row.diagnosis,
            icdCode: row.icd,
            diagnosisInitialStatus: row.status,
            diagnosisTreatment: row.plan,
            diagnosisFinalStatus: row.action === 'Resolved' ? 'RESOLVED' : 'ACTIVE',
            diagnosisFinalVisitId: 0,
            diagnosisResolvedDate: row.action === 'Resolved' ? new Date().toISOString().split('T')[0] : undefined,
            notes: row.notes
        }));
    }

    get diagnosisFollowUpReqListPayload(): DiagnosisFollowUpReq[] {
        return this.store.activeDiagnoses.map(row => {
            const existingFollowupId = this.store.diagnosisStore.diagnosisFollowupIds.get(row.id) || 0;

            return {
                diagnosisFollowupId: existingFollowupId,
                patientId: this.store.currentPatientId,
                visitDiagnosisId: parseInt(row.id.replace(/\D/g, '')) || 0,
                visitId: this.store.currentVisitId,
                initialOrigin: row.newStatus || null,
                diagnosisStatus: row.action,
                treatment: row.newPlan || null,
                notes: row.newNotes || null
            };
        });
    }

    get medicalHistoryDataListPayload(): MedicalHistoryData[] {
        return this.store.medicalHistoryDataList as MedicalHistoryData[];
    }
}
