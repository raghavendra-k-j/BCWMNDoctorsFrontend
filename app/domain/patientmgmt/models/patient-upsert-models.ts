import { z } from 'zod';

export const PatientUpsertReqSchema = z.object({
  hospitalNo: z.string().nullable(),
  name: z.string(),
  dob: z.date(),
  phone: z.string(),
  whatsappNo: z.string().nullable(),
  phoneSecondary: z.string().nullable(),
  email: z.string().nullable(),
  occupation: z.string().nullable(),

  addressLine1: z.string(),
  addressLine2: z.string().nullable(),
  city: z.string(),
  state: z.string(),
  country: z.string(),
  pincode: z.string(),

  husbandName: z.string().nullable(),
  husbandOccupation: z.string().nullable(),
  husbandBloodGroup: z.string().nullable(),
  husbandBloodRhFactor: z.string().nullable(),

  bloodGroup: z.string().nullable(),
  bloodRhFactor: z.string().nullable(),
  menstrualCycle: z.string().nullable(),
  riskFactors: z.string().nullable(),
  planOfManagement: z.string().nullable(),
  basicComments: z.string().nullable(),
  consultantIncharge: z.string().nullable(),

  emergencyContactName: z.string().nullable(),
  emergencyContactRelationship: z.string().nullable(),
  emergencyContactPhone: z.string().nullable(),
});

export type PatientUpsertReq = z.infer<typeof PatientUpsertReqSchema>;
