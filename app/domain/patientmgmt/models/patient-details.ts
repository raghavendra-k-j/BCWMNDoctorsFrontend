import z from "zod";
import { StaffActor } from "@/domain/common/models/staff-actor";

export const PatientDetailsSchema = z.object({
    // Basic Patient Information
    patientId: z.string(),
    facilityId: z.string(),
    branchId: z.string(),
    hospitalNo: z.string().nullable(),
    name: z.string(),
    dob: z.string().transform(val => new Date(val)),
    age: z.number(),
    profilePictureUrl: z.string().nullable(),

    // Personal Information
    occupation: z.string().nullable(),

    // Contact Information
    phone: z.string().nullable(),
    phoneSecondary: z.string().nullable(),
    whatsappNumber: z.string().nullable(),
    email: z.string().nullable(),

    // Address Information
    addressLine1: z.string().nullable(),
    addressLine2: z.string().nullable(),
    city: z.string().nullable(),
    state: z.string().nullable(),
    country: z.string().nullable(),
    pincode: z.string().nullable(),

    // Medical Information
    bloodGroup: z.string().nullable(),
    bloodRhFactor: z.string().nullable(),


    // Husband Details
    husbandName: z.string().nullable(),
    husbandOccupation: z.string().nullable(),
    husbandBloodGroup: z.string().nullable(),
    husbandBloodRhFactor: z.string().nullable(),

    // Emergency Contact
    emergencyContactName: z.string().nullable(),
    emergencyContactRelationship: z.string().nullable(),
    emergencyContactPhone: z.string().nullable(),

    // Medical Notes
    allergies: z.string().nullable(),
    riskFactors: z.string().nullable(),
    planOfManagement: z.string().nullable(),
    comments: z.string().nullable(),

    // Pregnancy / Clinical Details
    pregnancyStatus: z.number().nullable(),
    menstrualCycle: z.string().nullable(),
    consultantIncharge: z.string().nullable(),

    // Terms and Conditions
    tacAccepted: z.boolean().nullable(),
    tacAcceptedAt: z.string().nullable().transform(val => val ? new Date(val) : null),

    // Account Status
    isActive: z.boolean(),
    inactivatedAt: z.string().nullable().transform(val => val ? new Date(val) : null),
    inactivatedReason: z.string().nullable(),

    // Audit Information
    createdAt: z.string().transform(val => new Date(val)),
    creator: z.any().transform(val => StaffActor.fromJson(val)),
    updatedAt: z.string().transform(val => new Date(val)),
    updater: z.any().transform(val => StaffActor.fromJson(val)),
});

export type PatientDetails = z.infer<typeof PatientDetailsSchema>;

export function parsePatientDetails(json: any): PatientDetails {
    return PatientDetailsSchema.parse(json);
}