import { z } from "zod";
import { GynaecologyReqSchema } from "./gynaecology-req";
import { ExaminationReqSchema } from "./examination-req";
import { PrescriptionReqSchema } from "./prescription-req";
import { InvestigationReqSchema } from "./investigation-req";
import { DiagnosisReqSchema } from "./diagnosis-req";
import { DiagnosisFollowUpReqSchema } from "./diagnosis-followup-schema";
import { MedicalHistoryDataSchema } from "./medical-history-data";
import { VisitHeaderReqSchema } from "./visit-header-req";

export const CreateGynacVisitReqSchema = z.object({
    apptId: z.string().optional(),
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
