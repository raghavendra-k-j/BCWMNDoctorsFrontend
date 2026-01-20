import { z } from "zod";

export const VisitNumberResponseSchema = z.number();

export type VisitNumberResponse = z.infer<typeof VisitNumberResponseSchema>;

export const ExaminationReqSchema = z.object({
    visitExaminationId: z.number().optional(),
    visitId: z.number().optional(),
    visitType: z.string().nullish(),
    patientId: z.number().optional(),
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
    patientId: z.number().optional(),
    appointmentId: z.number().optional(),
    consultationMode: z.string().nullish(),
    seenBy: z.number().nullish(), // Changed to number to match ID expectation, or keep string if name
    visitId: z.number().optional(),
    visitType: z.string().nullish(),
    visitCategory: z.string().nullish(),
    visitDate: z.string().nullish(),
    visitTime: z.string().nullish(),
    advice: z.string().nullish(),
    followUpDate: z.string().nullish()
});
export type VisitHeaderReq = z.infer<typeof VisitHeaderReqSchema>;

// Gynaecology Request Schema
export const GynaecologyReqSchema = z.object({
    gyneVisitId: z.number().optional(),
    patientId: z.number().optional(),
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
    patientId: z.number().optional(),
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
    patientId: z.number().optional(),
    doctorId: z.number().optional(),
    noteId: z.number().optional(),
    prescribedAt: z.string().nullish(),
    test: z.string().nullish(),
    scans: z.string().nullish(),
    doctorPresUrl: z.string().nullish(),
    testUpdatedStatus: z.string().nullish(),
    scanUpdatedStatus: z.string().nullish()
});
export type InvestigationReq = z.infer<typeof InvestigationReqSchema>;


// Partial schema for the full request
export const CreateGynacVisitReqSchema = z.object({
    visitHeaderReq: VisitHeaderReqSchema.optional(),
    examinationReq: ExaminationReqSchema.optional(),
    gynaecologyReq: GynaecologyReqSchema.optional(),
    prescriptionReqList: z.array(PrescriptionReqSchema).optional(),
    investigationReqList: z.array(InvestigationReqSchema).optional()
}).passthrough(); 

export type CreateGynacVisitReq = z.infer<typeof CreateGynacVisitReqSchema>;
