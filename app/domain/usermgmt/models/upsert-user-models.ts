import { z } from "zod";
import { Gender } from "@/domain/common/models/gender";

export const StaffUpsertReqSchema = z.object({
    id: z.number().nullable(),
    roleId: z.number(),
    username: z.string().transform(val => val.trim()),
    firstName: z.string().transform(val => val.trim()),
    lastName: z.string().transform(val => val?.trim() || null).nullable(),
    email: z.string().transform(val => val.trim()),
    phone: z.string().transform(val => val?.trim() || null).nullable(),
    gender: z.string().transform(val => Gender.fromValue(val)),
    showProfilePicture: z.boolean().default(false),
    password: z.string().transform(val => val?.trim() || null).nullable(),
    doctorSpeciality: z.string().transform(val => val?.trim() || null).nullable(),
    doctorQualification: z.string().transform(val => val?.trim() || null).nullable(),
    doctorRegistrationNo: z.string().transform(val => val?.trim() || null).nullable(),
    doctorCareerStartDate: z.string().nullable().transform(val => val ? new Date(val) : null),
    doctorJoinDate: z.string().nullable().transform(val => val ? new Date(val) : null),
});

export type StaffUpsertReq = z.infer<typeof StaffUpsertReqSchema>;