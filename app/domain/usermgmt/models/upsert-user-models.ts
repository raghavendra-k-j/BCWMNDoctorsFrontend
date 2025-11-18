import { z } from "zod";

export const StaffUpsertReqSchema = z.object({
    staffId: z.string().nullable(),
    username: z.string().transform(val => val.trim()),
    firstName: z.string().transform(val => val.trim()),
    lastName: z.string().nullable().transform(val => val?.trim()),
    email: z.string().transform(val => val.trim()),
    phone: z.string().nullable().transform(val => val?.trim()),
    gender: z.string(),
    roleId: z.string(),
    showProfilePicture: z.boolean(),
    password: z.string().transform(val => val?.trim() || null).nullable(),
    doctorDetails: z.object({
        qualification: z.string().nullable().transform(val => val?.trim()),
        speciality: z.string().nullable().transform(val => val?.trim()),
        registrationNo: z.string().nullable().transform(val => val?.trim()),
        careerStartDate: z.date().nullable(),
    }).nullable(),
});

export type StaffUpsertReq = z.infer<typeof StaffUpsertReqSchema>;
