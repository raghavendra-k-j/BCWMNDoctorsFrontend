import { BloodGroup } from "@/domain/common/models/blood-group";
import { MenstrualCycle } from "@/domain/common/models/menstrual-cycle";
import { PregnancyStatus } from "@/domain/common/models/pregnancy-status";
import { RhFactor } from "@/domain/common/models/rh-factor";
import { StaffActor } from "@/domain/common/models/staff-actor";
import z from "zod";

//TODO: Code Review is Pending
export const PatientDetailsSchema = z.object({
    // Ids
    patientId: z.string(),
    facilityId: z.string(),
    branchId: z.string().nullable(),
    branchName: z.string().nullable().optional(),
    //registrationDate: z.string().nullable().optional().transform(val => val ? new Date(val) : null),
    regDate: z.string(),
    regTime: z.string(),
    // Basic Info
    hospitalNo: z.string().nullable(),
    name: z.string(),
    dob: z.string().nullable().transform(val => val ? new Date(val) : null),
    ageInYears: z.number().nullable().optional(),
    ageInMonths: z.number().nullable().optional(),

    // Contact Details
    phone: z.string(),
    phoneSecondary: z.string().nullable(),
    whatsappNo: z.string().nullable(),
    email: z.string().nullable(),

    // Additional Fields
    profilePictureUrl: z.string().nullable(),
    occupation: z.string().nullable(),

    // Address Details
    addressLine1: z.string(),
    addressLine2: z.string().nullable(),
    city: z.string(),
    state: z.string().nullable(),
    country: z.string().nullable(),
    pincode: z.string().nullable(),

    // Husband Details
    husbandName: z.string().nullable(),
    husbandOccupation: z.string().nullable(),
    husbandBloodGroup: z.string().nullable().transform(val => val ? BloodGroup.fromValue(val) : null),
    husbandBloodRhFactor: z.string().nullable().transform(val => val ? RhFactor.fromValue(val) : null),

    // Medical Details
    bloodGroup: z.string().nullable().transform(val => val ? BloodGroup.fromValue(val) : null),
    bloodRhFactor: z.string().nullable().transform(val => val ? RhFactor.fromValue(val) : null),
    menstrualCycle: z.string().nullable().transform(val => val ? MenstrualCycle.fromValue(val) : null),
    hasRisks: z.boolean().nullable(),
    riskFactors: z.string().nullable(),
    planOfManagement: z.string().nullable(),
    basicComments: z.string().nullable(),
    pregnancyStatus: z.string().nullable().transform(val => val ? PregnancyStatus.fromValue(val) : null),
    consultantIncharge: z.string().nullable(),

    // Emergency Contact
    emergencyContactName: z.string().nullable(),
    emergencyContactRelationship: z.string().nullable(),
    emergencyContactPhone: z.string().nullable(),
    maritalStatus: z.string().nullable(),
    accountCreatedBy: z.string().nullable(),
    salutation: z.string().nullable(),
    authorize: z.boolean().nullable().optional(),
    agree: z.boolean().nullable().optional(),
    regMode: z.string().nullable().optional(),

    // Status
    isActive: z.boolean(),
    inactivatedAt: z.string().nullable().transform(val => val ? new Date(val) : null),
    inactivatedReason: z.string().nullable(),

    // Audit Info
    createdAt: z.string().nullable().transform(val => val ? new Date(val) : null),
    creator: z.any().nullable().transform(val => val ? StaffActor.fromJson(val) : null),
    updatedAt: z.string().nullable().transform(val => val ? new Date(val) : null),
    updater: z.any().nullable().transform(val => val ? StaffActor.fromJson(val) : null),
});

export type PatientDetails = z.infer<typeof PatientDetailsSchema>;

export function parsePatientDetails(json: any): PatientDetails {
    return PatientDetailsSchema.parse(json);
}