import { optionalString } from '@/core/schema/common';
import { z } from 'zod';


//#region Staff Upsert Request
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
    }).nullish(),
});

export type StaffUpsertReq = z.infer<typeof StaffUpsertReqSchema>;
//#endregion


//#region Doctor Profile Update Request
export type DoctorProfileUpdateReq = {
    qualification: string;
    speciality: string;
    registrationNo: string;
    careerStartDate: Date;
};
//#endregion

//#region Doctor Profile Details (Response)
export const DoctorProfileDetailsSchema = z.object({
    qualification: z.string().nullable(),
    speciality: z.string().nullable(),
    registrationNo: z.string().nullable(),
    careerStartDate: z.coerce.date().nullable(),
    registrationCertificateUrl: z.string().nullable(),
    digitalSignatureUrl: z.string().nullable(),
});
export type DoctorProfileDetails = z.infer<typeof DoctorProfileDetailsSchema>;
//#endregion
