import { PatientMedicalHistorySaveReqSchema } from "@/domain/medical-history/models/patient-medical-history";
import { z } from "zod";
import { DiagnosisFollowUpReqSchema } from "./diagnosis-followup-schema";
import { DiagnosisReqSchema } from "./diagnosis-req";
import { ExaminationReqSchema } from "./examination-req";
import { GynaecologyReqSchema } from "./gynaecology-req";
import { InvestigationReqSchema } from "./investigation-req";
import { PrescriptionReqSchema } from "./prescription-req";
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
    medicalHistoryDataList: z.array(PatientMedicalHistorySaveReqSchema).optional()
}).passthrough();

export type CreateGynacVisitReq = z.infer<typeof CreateGynacVisitReqSchema>;
