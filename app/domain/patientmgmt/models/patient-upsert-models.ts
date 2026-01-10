import { optionalString } from '@/core/schema/common';
import { z } from 'zod';

export const PatientUpsertReqSchema = z.object({
  hospitalNo: optionalString,
  name: z.string(),
  dob: z.date().nullable(),
  age: z.number().nullable().optional(),
  phone: z.string(),
  whatsappNo: optionalString,
  phoneSecondary: optionalString,
  email: optionalString,
  occupation: optionalString,

  addressLine1: z.string(),
  addressLine2: optionalString,
  city: z.string(),
  state: z.string(),
  country: z.string(),
  pincode: z.string(),

  husbandName: optionalString,
  husbandOccupation: optionalString,
  husbandBloodGroup: optionalString,
  husbandBloodRhFactor: optionalString,

  bloodGroup: optionalString,
  bloodRhFactor: optionalString,
  menstrualCycle: optionalString,
  riskFactors: optionalString,
  planOfManagement: optionalString,
  basicComments: optionalString,
  consultantIncharge: optionalString,

  emergencyContactName: optionalString,
  emergencyContactRelationship: optionalString,
  emergencyContactPhone: optionalString,

  branch: z.string(),
  createdAt: z.date(),
  accountCreatedBy: optionalString,
  salutation: optionalString,
  maritalStatus: optionalString,
});

export type PatientUpsertReq = z.infer<typeof PatientUpsertReqSchema>;

export type UploadPatientPictureReq = {
  patientId: string;
  file: File | null;
};
