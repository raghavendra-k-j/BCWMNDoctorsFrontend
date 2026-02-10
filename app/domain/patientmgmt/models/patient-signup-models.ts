import { parsePatientDetails, type PatientDetails } from "./patient-details";
import z from "zod";

/**
 * Patient Sign Up Response Schema
 * Response from patient self-registration endpoint
 * Contains both patient details and account setup token
 */
export const PatientSignupResSchema = z.object({
    patientDetails: z.any().transform(val => parsePatientDetails(val)),
    tokenLoginUrl: z.string(),
});

export type PatientSignupRes = z.infer<typeof PatientSignupResSchema>;

export function parsePatientSignupRes(json: any): PatientSignupRes {
    return PatientSignupResSchema.parse(json);
}
