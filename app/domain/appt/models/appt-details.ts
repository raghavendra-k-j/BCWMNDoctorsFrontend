import { ApptTypeSchema } from "@/domain/common/models/appt-type";
import { ClinicalCategorySchema } from "@/domain/common/models/clinical-category";
import { ConsultationMode } from "@/domain/common/models/consulation-mode";
import { z } from "zod";
import { ApptCancellationInfoSchema } from "./appt-cancellation-info";
import { ApptDerivedPaymentStatus, ApptDerivedStatus } from "./appt-derived-statuses";
import { ApptDoctorInfoSchema } from "./appt-doctor-info";
import { ApptMeetingDetailsSchema } from "./appt-meeting-details";
import { ApptPatientInfoSchema } from "./appt-patient-info";
import { ApptPaymentInfoSchema } from "./appt-payment-info";
import { ApptSlotInfoSchema } from "./appt-slot-info";
import { ApptStatus } from "./appt-status";
import { ApptVisitInfoSchema } from "./appt-visit-info";
import { LastRescheduleInfoSchema } from "./last-reschedule-info";
import { MedicalRecordsStatus } from "./medical-records-status";

export const ApptDetailsSchema = z.object({
    apptId: z.coerce.string(),
    status: z.string().transform((v) => ApptStatus.requireFromValue(v)),
    derivedStatus: z.enum(ApptDerivedStatus),
    derivedPaymentStatus: z.enum(ApptDerivedPaymentStatus),
    isExpired: z.boolean(),
    expiredAt: z.coerce.date().nullable(),
    patientInfo: ApptPatientInfoSchema,
    doctorInfo: ApptDoctorInfoSchema,
    slotInfo: ApptSlotInfoSchema,
    paymentInfo: ApptPaymentInfoSchema.nullable(),
    isFreeAppointment: z.boolean(),
    meetingDetails: ApptMeetingDetailsSchema.nullable(),
    lastRescheduleInfo: LastRescheduleInfoSchema.nullable(),
    cancellationInfo: ApptCancellationInfoSchema.nullable(),
    consultationMode: z.string().transform((v) => ConsultationMode.requireFromValue(v)),
    clinicalCategory: ClinicalCategorySchema,
    apptType: ApptTypeSchema,
    reason: z.string(),
    symptoms: z.string().nullable(),
    visitId: z.coerce.string().nullable(),
    visitInfo: ApptVisitInfoSchema.nullable(),
    medicalRecordsStatus: z.enum(MedicalRecordsStatus),
    createdAt: z.coerce.date(),
});

export type ApptDetails = z.infer<typeof ApptDetailsSchema>;