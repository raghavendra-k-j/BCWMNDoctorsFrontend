import { z } from "zod";

export const StaffListItemSchema = z.object({
    staffId: z.string(),
    salutation: z.string().nullable(),
    firstName: z.string(),
    lastName: z.string().nullable(),
    email: z.string(),
    username: z.string(),
    phone: z.string().nullable(),
    profilePictureUrl: z.string().nullable(),
    roleName: z.string(),
    isSuperAdmin: z.boolean(),
    isActive: z.boolean(),
    accountSetupCompleted: z.boolean(),
    speciality: z.string().nullable(),
    qualification: z.string().nullable(),
    registrationNo: z.string().nullable(),
    careerStartDate: z.string().nullable().transform(val => val ? new Date(val) : null),
    yearsOfExperience: z.number().nullable(),
    createdAt: z.string().transform(val => new Date(val)),
});

export type StaffListItem = z.infer<typeof StaffListItemSchema>;