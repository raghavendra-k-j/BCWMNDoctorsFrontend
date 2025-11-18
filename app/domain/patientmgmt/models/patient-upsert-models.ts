import { z } from 'zod';

export const CreatePatientReqSchema = z.object({
  // Basic Fields
  hospitalNo: z.string().nullable(),
  name: z.string(),
  dob: z.date(),
  phone: z.string(),
  email: z.email().nullable(),
  whatsappNumber: z.string().nullable(),

  // Address Fields
  addressLine1: z.string(),
  addressLine2: z.string().nullable(),
  city: z.string(),
  state: z.string(),
  country: z.string(),

  // Emergency Contact Fields
  emergencyContactName: z.string().nullable(),
  emergencyContactRelationship: z.string().nullable(),
  emergencyContactPhone: z.string().nullable(),
});

export type CreatePatientReq = z.infer<typeof CreatePatientReqSchema>;


export const UpdatePatientReqSchema = CreatePatientReqSchema.extend({
  patientId: z.string(),
});

export type UpdatePatientReq = z.infer<typeof UpdatePatientReqSchema>;