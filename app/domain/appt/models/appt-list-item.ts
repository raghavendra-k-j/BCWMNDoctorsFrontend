import { z } from "zod";
import { ApptDerivedPaymentStatus, ApptDerivedStatus } from "./appt-derived-statuses";
import { ApptPaymentStatus } from "./appt-payment-status";
import { ApptStatus } from "./appt-status";
import { MedicalRecordsStatus, computeMedicalRecordsStatus } from "./medical-records-status";

const ApptListItemBaseSchema = z.object({
    apptId: z.coerce.string(),

    derivedStatus: z.enum(ApptDerivedStatus),
    status: z.string().transform((s) => ApptStatus.requireFromValue(s)),
    holdExpiresAt: z.coerce.date().nullable(),

    patientId: z.coerce.string(),
    patientSalutation: z.string().nullable(),
    patientName: z.string(),
    patientProfilePictureUrl: z.string().nullable(),

    doctorId: z.coerce.string(),
    doctorSalutation: z.string().nullable(),
    doctorFirstName: z.string(),
    doctorLastName: z.string().nullable(),
    doctorProfilePictureUrl: z.string().nullable(),
    doctorSpeciality: z.string().nullable(),

    slotStartsAt: z.coerce.date(),
    slotEndsAt: z.coerce.date(),

    derivedPaymentStatus: z.enum(ApptDerivedPaymentStatus),
    paymentStatus: z.string().transform((s) => ApptPaymentStatus.fromValue(s)).nullable(),

    isFreeAppointment: z.boolean(),
    hasMedicalRecordsToUpload: z.boolean(),
    isMedicalRecordsUploaded: z.boolean(),

    clinicalCategoryId: z.coerce.number().nullable(),
    clinicalCategoryName: z.string().nullable(),
    apptTypeId: z.coerce.number().nullable(),
    apptTypeName: z.string().nullable(),

    createdAt: z.coerce.date(),
});

export const ApptListItemSchema = ApptListItemBaseSchema.transform((data) => ({
    ...data,
    medicalRecordsStatus: computeMedicalRecordsStatus(data.hasMedicalRecordsToUpload, data.isMedicalRecordsUploaded),
}));

export type ApptListItem = z.infer<typeof ApptListItemSchema>;
