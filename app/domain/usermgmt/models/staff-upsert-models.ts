import { optionalString } from '@/core/schema/common';
import { z } from 'zod';


export const StaffUpsertReqSchema = z.object({
    // IDs
    roleId: z.string(),

    // Personal Info
    username: z.string().transform(val => val.trim()),
    firstName: z.string().transform(val => val.trim()),
    lastName: optionalString,
    email: z.string().transform(val => val.trim()),
    phone: optionalString,
    gender: z.string(),

    // Profile & Auth
    showProfilePicture: z.boolean().nullable(),
    password: optionalString,

    //  Doctor Details
    doctorDetails: z.object({
        qualification: optionalString,
        speciality: optionalString,
        registrationNo: optionalString,
        careerStartDate: z.date().nullable(),
    }).nullable(),
});

export type StaffUpsertReq = z.infer<typeof StaffUpsertReqSchema>;
