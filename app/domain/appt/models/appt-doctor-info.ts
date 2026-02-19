/**
 * Code Review: COMPLETED
 */

import { z } from "zod";

export const ApptDoctorInfoSchema = z.object({
    doctorId: z.coerce.string(),
    salutation: z.string().nullable(),
    firstName: z.string(),
    lastName: z.string().nullable(),
    profilePictureUrl: z.string().nullable(),
    showProfilePicture: z.boolean(),
    email: z.string().nullable(),
    phone: z.string().nullable(),
    speciality: z.string().nullable(),
});

export type ApptDoctorInfo = z.infer<typeof ApptDoctorInfoSchema>;