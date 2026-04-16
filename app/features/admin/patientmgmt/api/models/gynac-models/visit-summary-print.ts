import { z } from "zod";

export const VisitSummaryPrintSchema = z.object({
    visitDate: z.string().nullish(),
    visitTime: z.string().nullish(),
    consultationMode: z.string().nullish(),
    presentComplaints: z.string().nullish(),
    scans: z.string().nullish(),
    labs: z.string().nullish(),
    remarks: z.string().nullish(),
    followUpDate: z.string().nullish(),
    followUpMode: z.string().nullish(),
    followUpInstruction: z.string().nullish(),
    patientId: z.string().nullish(),
    name: z.string().nullish(),
    age: z.number().nullish(),
    phone: z.string().nullish(),
    docName: z.string().nullish(),
    docSignature: z.string().nullish(),
    docQualification: z.string().nullish(),
    docRegistrationNo: z.string().nullish(),
    drugAllergies: z.array(z.string()).nullish(),

    diagnosisEntityList: z.array(z.object({
        visitDiagnosisId: z.coerce.number(),
        diagnosisName: z.string().nullish(),
        icdCode: z.string().nullish(),
        diagnosisInitialStatus: z.string().nullish(),
        diagnosisTreatment: z.string().nullish(),
        diagnosisFinalStatus: z.string().nullish(),
        notes: z.string().nullish(),
    })).nullish(),

    prescriptionDetailsEntityList: z.array(z.object({
        presscriptionId: z.coerce.number(),
        medName: z.string().nullish(),
        dose: z.string().nullish(),
        medIntakeTiming: z.string().nullish(),
        frequency: z.string().nullish(),
        duration: z.string().nullish(),
        instructions: z.string().nullish(),
        routeOfAdministration: z.string().nullish(),
    })).nullish(),
}).passthrough();

export type VisitSummaryPrint = z.infer<typeof VisitSummaryPrintSchema>;
