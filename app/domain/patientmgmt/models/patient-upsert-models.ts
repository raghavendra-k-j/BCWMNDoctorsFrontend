import { z } from 'zod';

export const CreatePatientReqSchema = z.object({
  hospitalNo: z.string().nullable(),
  name: z.string(),
  dob: z.date(),
  phone: z.string(),
  email: z.email().nullable(),
  whatsappNumber: z.string().nullable(),
  addressLine1: z.string(),
  addressLine2: z.string().nullable(),
  city: z.string(),
  state: z.string(),
  country: z.string(),
  emergencyContactName: z.string().nullable(),
  emergencyContactRelationship: z.string().nullable(),
  emergencyContactPhone: z.string().nullable(),
});

export type CreatePatientReq = z.infer<typeof CreatePatientReqSchema>;