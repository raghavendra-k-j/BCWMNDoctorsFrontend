import { z } from "zod";

export const PatientListItemSchema = z.object({
    patientId: z.string(),
    facilityId: z.string(),
    branchId: z.string().nullable(),
    hospitalNo: z.string().nullable(),
    name: z.string(),
    salutation: z.string().nullable(),
    profilePictureUrl: z.string().nullable(),
    // dob: z.string().transform(val => new Date(val)),
    dob: z.string().nullable().transform(val => val ? new Date(val) : null),
    ageInYears: z.number(),
    ageInMonths: z.number().nullable(),
    phone: z.string(),
    email: z.string().nullable(),
    hasRisks: z.boolean().nullable(),
    isActive: z.boolean(),
    createdAt: z.coerce.date(),
});

export type PatientListItem = z.infer<typeof PatientListItemSchema>;