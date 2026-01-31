import { z } from "zod";

export const VisitNumberResponseSchema = z.number();

export type VisitNumberResponse = z.infer<typeof VisitNumberResponseSchema>;

export const ExaminationReqSchema = z.object({
    visitExaminationId: z.number().optional(),
    visitId: z.number().optional(),
    visitType: z.string().nullish(),
    patientId: z.string().optional(),
    height: z.number().nullish(),
    weight: z.number().nullish(),
    bmi: z.number().nullish(),
    pulse: z.number().nullish(),
    bpSystolic: z.number().nullish(),
    bpDiastolic: z.number().nullish(),
    pallor: z.string().nullish(),
    tyroid: z.string().nullish(),
    cvs: z.string().nullish(),
    breasts: z.string().nullish(),
    respiratorySystem: z.string().nullish(),
    perAbdomen: z.string().nullish(),
    vaginaVulva: z.string().nullish(),
    cervix: z.string().nullish(),
    uterus: z.string().nullish(),
    adnexa: z.string().nullish()
});

export type ExaminationReq = z.infer<typeof ExaminationReqSchema>;

// Partial schema for the full request, focusing on examinationReq for now
// Visit Header Schema
export const VisitHeaderReqSchema = z.object({
    visitHeaderId: z.number().optional(),
    facilityId: z.number().optional(),
    branchId: z.number().optional(),
    patientId: z.string().optional(),
    appointmentId: z.number().optional(),
    consultationMode: z.string().nullish(),
    seenBy: z.number().nullish(), // Changed to number to match ID expectation, or keep string if name
    visitId: z.number().optional(),
    visitType: z.string().nullish(),
    visitCategory: z.string().nullish(),
    visitDate: z.string().nullish(),
    visitTime: z.string().nullish(),
    advice: z.string().nullish(),
    followUpDate: z.string().nullish(),
    doctorPrivateNotes: z.string().nullish(),
    followUpMode: z.string().nullish(),
    followUpInstructions: z.string().nullish()
});
export type VisitHeaderReq = z.infer<typeof VisitHeaderReqSchema>;

// Gynaecology Request Schema
export const GynaecologyReqSchema = z.object({
    gyneVisitId: z.number().optional(),
    patientId: z.string().optional(),
    visitId: z.number().optional(),
    presentComplaints: z.string().nullish(),
    menstrualStatus: z.string().nullish(),
    cervicalScreeningDone: z.string().nullish(),
    cervicalScreeningType: z.string().nullish(),
    cervicalScreeningDate: z.string().nullish(),
    cervicalScreeningResult: z.string().nullish(),
    lmp: z.string().nullish(),
    para: z.union([z.number(), z.string()]).nullish(), // Accept number or string for flexibility
    contraception: z.string().nullish(),
    menstrualPattern: z.string().nullish(),
    menarche: z.number().nullish(),
    flow: z.string().nullish(),
    cycleLength: z.number().nullish(),
    bleedingDuration: z.number().nullish(),
    painWithPeriods: z.string().nullish(),
    painDuration: z.number().nullish(),
    interMenstrualSpotting: z.boolean().or(z.string().transform(val => val === 'yes')).nullish(),
    postcoitalBleeding: z.boolean().or(z.string().transform(val => val === 'yes')).nullish(),
    micturition: z.string().nullish(),
    bowels: z.string().nullish(),
    weightChanges: z.string().nullish(),
    micturitionComments: z.string().nullish(),
    bowelsComments: z.string().nullish(),
    weightChangeComments: z.string().nullish()
});
export type GynaecologyReq = z.infer<typeof GynaecologyReqSchema>;


// Prescription Schema
export const PrescriptionReqSchema = z.object({
    id: z.number().optional(),
    patientId: z.string().optional(),
    doctorId: z.number().optional(),
    visitId: z.number().optional(),
    visitType: z.string().nullish(),
    noteId: z.number().optional(),
    visitDate: z.string().nullish(),
    medName: z.string().nullish(),
    dose: z.string().nullish(),
    frequency: z.string().nullish(),
    duration: z.string().nullish(),
    instructions: z.string().nullish(),
    url: z.string().nullish(),
    medIntakeTiming: z.string().nullish()
});
export type PrescriptionReq = z.infer<typeof PrescriptionReqSchema>;

// Investigation Schema
export const InvestigationReqSchema = z.object({
    id: z.number().optional(),
    patientId: z.string().optional(),
    doctorId: z.number().optional(),
    noteId: z.number().optional(),
    visitId: z.number().optional(),
    prescribedAt: z.string().nullish(),
    test: z.string().nullish(),
    scans: z.string().nullish(),
    doctorPresUrl: z.string().nullish(),
    testUpdatedStatus: z.string().nullish(),
    scanUpdatedStatus: z.string().nullish()
});
export type InvestigationReq = z.infer<typeof InvestigationReqSchema>;


// Diagnosis Request Schema
export const DiagnosisReqSchema = z.object({
    visitDiagnosisId: z.number().optional().default(0),
    patientId: z.string().optional(),
    visitId: z.number().optional(),
    visitType: z.string().nullish(),
    icdCode: z.string().nullish(),
    diagnosisName: z.string().nullish(),
    diagnosisInitialStatus: z.string().nullish(),
    diagnosisTreatment: z.string().nullish(),
    diagnosisFinalStatus: z.string().nullish(),
    diagnosisFinalVisitId: z.number().optional().default(0),
    diagnosisResolvedDate: z.string().nullish(),
    notes: z.string().nullish()
});
export type DiagnosisReq = z.infer<typeof DiagnosisReqSchema>;

// Diagnosis Follow Up Request Schema
export const DiagnosisFollowUpReqSchema = z.object({
    diagnosisFollowupId: z.number().optional().default(0),
    patientId: z.string().optional(),
    visitDiagnosisId: z.number().optional(), // This might need mapping from existing diagnosis ID
    visitId: z.number().optional(),
    diagnosisName: z.string().nullish(),
    visitType: z.string().nullish(),
    initialOrigin: z.string().nullish(),
    diagnosisStatus: z.string().nullish(),
    treatment: z.string().nullish(),
    notes: z.string().nullish()
});
export type DiagnosisFollowUpReq = z.infer<typeof DiagnosisFollowUpReqSchema>;

// Medical History Data Schema
export const MedicalHistoryDataSchema = z.object({
    medicalHistoryDataId: z.number().optional().default(0),
    facilityId: z.number().optional().default(0),
    branchId: z.number().optional().default(0),
    patientId: z.string().optional(),
    visitId: z.number().optional(),
    visitType: z.string().nullish(),
    pregnancyNo: z.number().optional().default(0),
    medicalHistoryMasterId: z.number().optional().default(0),
    category: z.string().nullish(),
    name: z.string().nullish(),
    meddSelectedOption: z.string().nullish(),
    meddIsRisk: z.boolean().optional()
});
export type MedicalHistoryData = z.infer<typeof MedicalHistoryDataSchema>;

// Partial schema for the full request
export const CreateGynacVisitReqSchema = z.object({
    visitHeaderReq: VisitHeaderReqSchema.optional(),
    examinationReq: ExaminationReqSchema.optional(),
    gynaecologyReq: GynaecologyReqSchema.optional(),
    prescriptionReqList: z.array(PrescriptionReqSchema).optional(),
    investigationReqList: z.array(InvestigationReqSchema).optional(),
    diagnosisReqList: z.array(DiagnosisReqSchema).optional(),
    diagnosisFollowUpReqList: z.array(DiagnosisFollowUpReqSchema).optional(),
    medicalHistoryDataList: z.array(MedicalHistoryDataSchema).optional()
}).passthrough();

export type CreateGynacVisitReq = z.infer<typeof CreateGynacVisitReqSchema>;

// Visit History Filter Request Schema
export const VisitHistoryFilterReqSchema = z.object({
    page: z.number().optional(),
    size: z.number().optional(),
    searchName: z.string().nullish(),
    visitCategory: z.string().nullish(),
    consultationMode: z.string().nullish(),
    sortBy: z.string().nullish(),
    sortDirection: z.string().nullish(),
    fromDate: z.string().nullish(),
    toDate: z.string().nullish(),
    menstrualStatus: z.string().nullish()
});
export type VisitHistoryFilterReq = z.infer<typeof VisitHistoryFilterReqSchema>;

// Visit Item Schema (for table display)
export const VisitItemSchema = z.object({
    visitId: z.number(),
    visitDate: z.string(),
    complaints: z.string().nullish(),
    weight: z.number().nullish(),
    bpSystolic: z.number().nullish(),
    bpDiastolic: z.number().nullish(),
    seenBy: z.string().nullish(),
    followUpDate: z.string().nullish(),
    presentComplaints: z.string().nullish(),
    allowedCount: z.number().nullish(),
    visitCategory: z.string().nullish()
});
export type VisitItem = z.infer<typeof VisitItemSchema>;

// Paginated Response Schema
export const PaginatedVisitHistoryResponseSchema = z.object({
    content: z.array(VisitItemSchema),
    page: z.number(),
    size: z.number(),
    totalElements: z.number(),
    totalPages: z.number(),
    last: z.boolean()
});
export type PaginatedVisitHistoryResponse = z.infer<typeof PaginatedVisitHistoryResponseSchema>;
export const VisitDetailsResponseSchema = z.object({
    visitHeaderEntity: z.object({
        visitHeaderId: z.number(),
        facilityId: z.number().nullish(),
        branchId: z.number().nullish(),
        patientId: z.string().nullish(),
        consultationMode: z.string().nullish(),
        seenBy: z.number().nullish(), // API sends number (ID)
        visitId: z.number(),
        appointmentId: z.number().nullish(),
        visitType: z.string().nullish(),
        visitCategory: z.string().nullish(),
        visitDate: z.string().nullish(),
        visitTime: z.string().nullish(),
        followUpDate: z.string().nullish(),
        advice: z.string().nullish(),
        doctorName: z.string().nullish(),
        doctorPrivateNotes: z.string().nullish(),
        followUpMode: z.string().nullish(),
        followUpInstruction: z.string().nullish()
    }).nullish(),

    diagnosisEntityList: z.array(z.object({
        visitDiagnosisId: z.number(),
        patientId: z.string().nullish(),
        visitId: z.number(),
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
        diagnosisFollowupId: z.number(),
        patientId: z.string().nullish(),
        visitDiagnosisId: z.number(),
        visitId: z.number(),
        initialOrigin: z.string().nullish(),
        diagnosisName: z.string().nullish(),
        diagnosisStatus: z.string().nullish(),
        treatment: z.string().nullish(),
        notes: z.string().nullish()
    })).nullish(),

    examinationEntity: z.object({
        visitExaminationId: z.number(),
        visitId: z.number(),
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

    gynaecologyEntity: z.object({
        gyneVisitId: z.number(),
        visitId: z.number(),
        presentComplaints: z.string().nullish(),
        menstrualStatus: z.string().nullish(),
        cervicalScreeningDone: z.string().nullish(),
        cervicalScreeningType: z.string().nullish(),
        cervicalScreeningDate: z.string().nullish(),
        cervicalScreeningResult: z.string().nullish(),
        lmp: z.string().nullish(),
        para: z.number().nullish(), // API number
        contraception: z.string().nullish(),
        menstrualPattern: z.string().nullish(),
        menarche: z.number().nullish(),
        flow: z.string().nullish(),
        cycleLength: z.number().nullish(),
        bleedingDuration: z.number().nullish(),
        painWithPeriods: z.string().nullish(),
        painDuration: z.number().nullish(),
        interMenstrualSpotting: z.boolean().nullish(),
        postcoitalBleeding: z.boolean().nullish(),
        micturition: z.string().nullish(),
        bowels: z.string().nullish(),
        weightChanges: z.string().nullish(),
        micturitionComments: z.string().nullish(),
        bowelsComments: z.string().nullish(),
        weightChangeComments: z.string().nullish()
    }).nullish(),

    prescriptionDetailsEntities: z.array(z.object({
        presscriptionId: z.number(),
        patientId: z.string().nullish(),
        medName: z.string().nullish(),
        dose: z.string().nullish(),
        frequency: z.string().nullish(),
        duration: z.string().nullish(),
        instructions: z.string().nullish(),
        medIntakeTiming: z.string().nullish()
    })).nullish(),

    investigationHistoryEntity: z.array(z.object({
        investigationId: z.number(),
        test: z.string().nullish(),
        scans: z.string().nullish()
    })).nullish()

    // MedicalHistoryDataList omitted for brevity as UI might not fully use it yet or handled separately
}).passthrough();

export type VisitDetailsResponse = z.infer<typeof VisitDetailsResponseSchema>;

export const PatientDetailsSchema = z.object({
    patientId: z.string(),
    name: z.string().nullish(),
    age: z.number().nullish(),
    dob: z.string().nullish(),
    bloodGroup: z.string().nullish(),
    bloodRhFactor: z.string().nullish(),
    hospitalNo: z.string().nullish(),
    phone: z.string().nullish(),
    regDate: z.string().nullish()
}).passthrough();

export type PatientDetails = z.infer<typeof PatientDetailsSchema>;

// Previous Diagnosis Item Schema
export const PreviousDiagnosisItemSchema = z.object({
    visitDiagnosisId: z.number(),
    patientId: z.string().nullish(),
    visitId: z.number(),
    visitType: z.string().nullish(),
    icdCode: z.string().nullish(),
    diagnosisName: z.string().nullish(),
    diagnosisInitialStatus: z.string().nullish(), // CLINICAL/CONFIRMED
    diagnosisTreatment: z.string().nullish(),
    diagnosisFinalStatus: z.string().nullish(), // ACTIVE, RESOLVED, etc.
    diagnosisFinalVisitId: z.number().nullish(),
    diagnosisResolvedDate: z.string().nullish(),
    notes: z.string().nullish(),
    createdBy: z.string().nullish(),
    createdAt: z.string().nullish(),
    updatedBy: z.string().nullish(),
    updatedAt: z.string().nullish()
});

export type PreviousDiagnosisItem = z.infer<typeof PreviousDiagnosisItemSchema>;

// Previous Diagnosis Response Schema (array of diagnosis items)
export const PreviousDiagnosisResponseSchema = z.array(PreviousDiagnosisItemSchema);

// Diagnosis Flow Schema
export const DiagnosisFlowItemSchema = z.object({
    visitDiagnosisId: z.number(),
    patientId: z.string().nullish(),
    visitId: z.number(),
    visitType: z.string().nullish(),
    diagnosisName: z.string().nullish(),
    icdCode: z.string().nullish(),
    diagnosisInitialStatus: z.string().nullish(),
    diagnosisTreatment: z.string().nullish(),
    diagnosisFinalStatus: z.string().nullish(),
    diagnosisFinalVisitId: z.number().nullish(),
    diagnosisResolvedDate: z.string().nullish(),
    notes: z.string().nullish(),
    createdBy: z.custom<any>(), // Allow any type for now as schema says 0 but potentially string
    createdAt: z.string().nullish(),
    updatedBy: z.custom<any>(),
    updatedAt: z.string().nullish(),
    followUps: z.array(z.object({
        diagnosisFollowupId: z.number().optional(),
        patientId: z.string().optional(),
        visitDiagnosisId: z.number().optional(),
        visitId: z.number().optional(),
        initialOrigin: z.string().nullish(),
        diagnosisStatus: z.string().nullish(),
        treatment: z.string().nullish(),
        notes: z.string().nullish()
    })).optional()
});

export type DiagnosisFlowItem = z.infer<typeof DiagnosisFlowItemSchema>;

export const DiagnosisFlowResponseSchema = z.array(DiagnosisFlowItemSchema);

export type DiagnosisFlowResponse = z.infer<typeof DiagnosisFlowResponseSchema>;

export type PreviousDiagnosisResponse = z.infer<typeof PreviousDiagnosisResponseSchema>;
