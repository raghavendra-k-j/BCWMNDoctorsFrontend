import { z } from "zod";
import { toPainDurationArray, toStringArray, toBoolean } from "./api-utils";

export const VisitDetailsResponseSchema = z.object({
    visitHeaderEntity: z.object({
        visitHeaderId: z.coerce.number(),
        facilityId: z.number().nullish(),
        branchId: z.number().nullish(),
        branchName: z.string().nullish(),
        patientId: z.string().nullish(),
        consultationMode: z.string().nullish(),
        seenBy: z.union([z.number(), z.string()]).nullish(), // seenBy can be string name or ID
        visitId: z.coerce.number(),
        parentVisitId: z.number().nullish(),
        appointmentId: z.coerce.string().nullable(),
        visitType: z.string().nullish(),
        visitCategory: z.string().nullish(),
        visitDate: z.string().nullish(),
        visitTime: z.string().nullish(),
        followUpDate: z.string().nullish(),
        advice: z.string().nullish(),
        doctorName: z.string().nullish(),
        doctorPrivateNotes: z.string().nullish(),
        followUpMode: z.string().nullish(),
        followUpInstruction: z.string().nullish(),
        followUpUnit: z.string().nullish(),
        followUpValue: z.coerce.number().nullish(),
        doctorSignature: z.string().nullish()
    }).nullish(),

    diagnosisEntityList: z.array(z.object({
        visitDiagnosisId: z.coerce.number(),
        diagCode: z.coerce.number().nullish(),
        patientId: z.string().nullish(),
        visitId: z.coerce.number(),
        icdCode: z.string().nullish(),
        diagnosisName: z.string().nullish(),
        diagnosisInitialStatus: z.string().nullish(), // CLINICAL/CONFIRMED
        diagnosisTreatment: z.string().nullish(),
        diagnosisFinalStatus: z.string().nullish(),
        diagnosisFinalVisitId: z.number().nullish(),
        diagnosisResolvedDate: z.string().nullish(),
        notes: z.string().nullish()
    })).nullish(),

    diagnosisFollowupEntityList: z.array(z.object({
        diagnosisFollowupId: z.coerce.number(),
        diagCode: z.coerce.number().nullish(),
        patientId: z.string().nullish(),
        visitDiagnosisId: z.coerce.number(),
        visitId: z.coerce.number(),
        initialOrigin: z.string().nullish(),
        diagnosisName: z.string().nullish(),
        diagnosisStatus: z.string().nullish(),
        treatment: z.string().nullish(),
        notes: z.string().nullish()
    })).nullish(),

    examinationEntity: z.object({
        visitExaminationId: z.coerce.number(),
        visitId: z.coerce.number(),
        examHeight: z.number().nullish(),
        examWeight: z.number().nullish(),
        examBmi: z.number().nullish(),
        examPulse: z.number().nullish(),
        examBpSystolic: z.number().nullish(),
        examBpDiastolic: z.number().nullish(),
        pallor: z.string().nullish(),
        thyroid: z.string().nullish(),
        cvs: z.string().nullish(),
        breats: z.string().nullish(),
        respiratorySystem: z.string().nullish(),
        perAbdomen: z.string().nullish(),
        vaginaVulva: z.string().nullish(),
        cervix: z.string().nullish(),
        uterus: z.string().nullish(),
        adnexa: z.string().nullish()
    }).nullish(),
    // Updated to use the correct key (`gynaecologyDetails`) for proper data binding. 14/Apr/2026
    gynaecologyDetails: z.object({
        gyneVisitId: z.coerce.number(),
        visitId: z.coerce.number(),
        presentComplaints: z.string().nullish(),
        menstrualStatus: z.string().nullish(),
        cervicalScreeningDone: z.string().nullish(),
        cervicalScreeningType: z.string().nullish(),
        cervicalScreeningDate: z.string().nullish(),
        cervicalScreeningResult: z.string().nullish(),
        cervicalScreeningComments: z.string().nullish(),
        lmp: z.string().nullish(),
        para: z.union([z.number(), z.string()]).nullish(), // API number or string
        contraception: z.string().nullish(),
        menstrualPattern: z.string().nullish(),
        menarche: z.coerce.number().nullish(),
        flow: z.string().nullish(),
        cycleLength: z.string().nullish(),
        bleedingDuration: z.coerce.number().nullish(),
        painWithPeriods: z.string().nullish(),
        painDuration: z.preprocess(toPainDurationArray, z.array(z.string()).nullish()).nullish(),
        menopauseAttainedYear: z.union([z.string(), z.number()]).transform(v => v.toString()).nullish(),
        interMenstrualSpotting: z.preprocess(toBoolean, z.boolean().nullish()).nullish(),
        postcoitalBleeding: z.preprocess(toBoolean, z.boolean().nullish()).nullish(),
        menstrualComments: z.string().nullish(),
        coitalHistory: z.string().nullish(),
        micturition: z.preprocess(toStringArray, z.array(z.string()).nullish()).nullish(),
        bowels: z.string().nullish(),
        weightChanges: z.string().nullish(),
        micturitionComments: z.string().nullish(),
        bowelsComments: z.string().nullish(),
        weightChangeComments: z.string().nullish()
    }).nullish(),

    prescriptionDetailsEntities: z.array(z.object({
        presscriptionId: z.coerce.number(),
        patientId: z.string().nullish(),
        medName: z.string().nullish(),
        dose: z.string().nullish(),
        frequency: z.string().nullish(),
        duration: z.string().nullish(),
        instructions: z.string().nullish(),
        medIntakeTiming: z.string().nullish(),
        routeOfAdministration: z.string().nullish(),
        isCurrentMedication: z.boolean().nullish()
    })).nullish(),

    investigationHistoryEntity: z.array(z.object({
        investigationId: z.coerce.number(),
        test: z.string().nullish(),
        scans: z.string().nullish()
    })).nullish()

    // MedicalHistoryDataList omitted for brevity as UI might not fully use it yet or handled separately
}).passthrough();

export type VisitDetailsResponse = z.infer<typeof VisitDetailsResponseSchema>;
