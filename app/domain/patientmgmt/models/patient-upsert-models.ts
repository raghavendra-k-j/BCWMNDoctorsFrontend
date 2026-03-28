import { optionalString } from '@/core/schema/common';
import { z } from 'zod';

export const PatientUpsertReqSchema = z.object({
  hospitalNo: optionalString,
  name: z.string(),
  dob: z.string().nullable().optional(),
  age: z.number().nullable().optional(),
  ageInYears: z.number().nullable().optional(),
  ageInMonths: z.number().nullable().optional(),
  phone: z.string(),
  whatsappNo: optionalString,
  phoneSecondary: optionalString,
  email: optionalString,
  profilePictureUrl: optionalString,
  occupation: optionalString,

  addressLine1: z.string(),
  addressLine2: optionalString,
  city: z.string(),
  state: optionalString,
  country: optionalString,
  pincode: optionalString,

  husbandName: optionalString,
  husbandOccupation: optionalString,
  husbandBloodGroup: optionalString,
  husbandBloodRhFactor: optionalString,

  bloodGroup: optionalString,
  bloodRhFactor: optionalString,
  menstrualCycle: optionalString,
  hasRisks: z.boolean().optional(),
  riskFactors: optionalString,
  planOfManagement: optionalString,
  basicComments: optionalString,
  pregnancyStatus: optionalString,
  consultantIncharge: optionalString,

  emergencyContactName: optionalString,
  emergencyContactRelationship: optionalString,
  emergencyContactPhone: optionalString,

  branch: z.string(),
  branchId: z.string().nullable().optional(),
  regDate: z.string(),
  regTime: z.string(),
  accountCreatedBy: optionalString,
  salutation: optionalString,
  maritalStatus: optionalString,
  authorize: z.boolean().optional(),
  agree: z.boolean().optional(),
  isActive: z.boolean().optional(),
  inactivatedAt: z.date().nullable().optional(),
  inactivatedReason: optionalString,
  facilityId: z.string(),
  regMode: optionalString,
});

export type PatientUpsertReq = z.infer<typeof PatientUpsertReqSchema>;

export type UploadPatientPictureReq = {
  patientId: string;
  file: File | null;
};
