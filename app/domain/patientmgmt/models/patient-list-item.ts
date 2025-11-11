import { z } from "zod";

export const PatientListItemSchema = z.object({
    patientId: z.number(),
    facilityId: z.number(),
    branchId: z.number(),
    hospitalNo: z.string(),
    name: z.string(),
    profilePictureUrl: z.string().nullable(),
    dob: z.string().transform(val => new Date(val)),
    age: z.number(),
    phone: z.string(),
    email: z.string(),
    isActive: z.boolean(),
    createdAt: z.string().transform(val => new Date(val)),
});

export type PatientListItem = z.infer<typeof PatientListItemSchema>;