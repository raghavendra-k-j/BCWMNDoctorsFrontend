/**
 * Code Review: COMPLETED
*/

import { z } from "zod";

export const ApptPatientInfoSchema = z.object({
    patientId: z.coerce.string(),
    hospitalNo: z.string().nullable(),
    salutation: z.string().nullable(),
    name: z.string(),
    profilePictureUrl: z.string().nullable(),
    phone: z.string().nullable(),
    email: z.string().nullable(),
});

export type ApptPatientInfo = z.infer<typeof ApptPatientInfoSchema>;