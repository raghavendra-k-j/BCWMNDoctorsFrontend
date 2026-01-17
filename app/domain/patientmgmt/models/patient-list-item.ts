import { z } from "zod";

export const PatientListItemSchema = z.object({
    patientId: z.string(),
    facilityId: z.string(),
    branchId: z.string().nullable(),
    hospitalNo: z.string().nullable(),
    name: z.string(),
    profilePictureUrl: z.string().nullable(),
    dob: z.string().transform(val => new Date(val)),
    age: z.number(),
    phone: z.string(),
    email: z.string().nullable(),
    hasRisks: z.boolean().nullable(),
    isActive: z.boolean(),
    createdAt: z.string().nullable().transform(val => val ? new Date(val) : null),
});

export type PatientListItem = z.infer<typeof PatientListItemSchema>;