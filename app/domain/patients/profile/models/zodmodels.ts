import { z } from "zod";

/* --------------------------------------------------
   WOMAN REGISTRATION
-------------------------------------------------- */
export const WomanRegistrationSchema = z.object({
  womanId: z.string(),
  womanName: z.string(),
  photoUrl: z.string().nullable().optional(),
  hospitalNo: z.string().nullable().optional(),
  dob: z.string().nullable().optional(),
  age: z.number().nullable().optional(),
  occupation: z.string().nullable().optional(),

  addressLine1: z.string().nullable().optional(),
  addressLine2: z.string().nullable().optional(),
  pincode: z.number().nullable().optional(),
  city: z.string().nullable().optional(),
  state: z.string().nullable().optional(),
  country: z.string().nullable().optional(),

  phonePrimary: z.string().nullable().optional(),
  phoneSecondary: z.string().nullable().optional(),
  whatsappNo: z.string().nullable().optional(),
  email: z.string().nullable().optional(),

  bloodGroup: z.number().nullable().optional(),
  bloodRhFactor: z.number().nullable().optional(),

  husbandName: z.string().nullable().optional(),
  husbandOccupation: z.string().nullable().optional(),
  husbandBloodGroup: z.number().nullable().optional(),

  emergencyContactName: z.string().nullable().optional(),
  emergencyContactNo: z.string().nullable().optional(),
  emergencyRelationship: z.string().nullable().optional(),

  allergies: z.string().nullable().optional(),
  regRiskFactors: z.string().nullable().optional(),
  womanAllRisks: z.string().nullable().optional(),

  height: z.number().nullable().optional(),
  weight: z.number().nullable().optional(),

  planOfManagement: z.string().nullable().optional(),
  pregnancyStatus: z.number().nullable().optional(),
  basicComments: z.string().nullable().optional(),

  consultantIncharge: z.string().nullable().optional(),
  createdAt: z.string().nullable().optional(),
  updatedAt: z.string().nullable().optional(),
});

export type WomanRegistration = z.infer<typeof WomanRegistrationSchema>;

/* --------------------------------------------------
   MEDICAL HISTORY
-------------------------------------------------- */
export const MedicalHistorySchema = z.object({
  medHistoryId: z.number(),
  branchId: z.number(),
  patientId: z.number(),

  pastHistory: z.string().nullable().optional(),
  pastHistoryHasRisk: z.boolean().optional(),
  personalHistory: z.string().nullable().optional(),
  personalHistoryHasRisk: z.boolean().optional(),
  familyHistory: z.string().nullable().optional(),
  familyHistoryHasRisk: z.boolean().optional(),
  presentMedication: z.string().nullable().optional(),
  allergies: z.string().nullable().optional(),
  surgicalHistory: z.string().nullable().optional(),

  createdAt: z.string().nullable().optional(),
  updatedAt: z.string().nullable().optional(),

});

export type MedicalHistory = z.infer<typeof MedicalHistorySchema>;

/* --------------------------------------------------
   OBSTETRIC HISTORY LIST
-------------------------------------------------- */
export const ObstetricHistorySchema = z.object({

  pregnancyNo: z.number(),
  pregnancyYear: z.string().nullable().optional(),
  pregnancyOutcome: z.string().nullable().optional(),
  gestationalAge: z.string().nullable().optional(),
  modeOfDelivery: z.string().nullable().optional(),
  babyGender: z.string().nullable().optional(),
  babyWeight: z.string().nullable().optional(),
  risks: z.string().nullable().optional(),
  remarks: z.string().nullable().optional(),
  createdAt: z.string().nullable().optional(),
  updatedAt: z.string().nullable().optional(),
});

export const ObstetricHistoryListSchema = z.array(ObstetricHistorySchema);

export type ObstetricHistory = z.infer<typeof ObstetricHistorySchema>;

/* -------------------------------------------------- 
   OBSTETRIC SUMMARY
-------------------------------------------------- */
export const ObstetricSummarySchema = z.object({
  obsSummaryId: z.number().nullable().optional(),
  //branachId: z.number(),
  branchId: z.number(),
  patientId: z.string(),
  gravida: z.number().nullable().optional(),
  para: z.number().nullable().optional(),
  totalTermBirths: z.number().nullable().optional(),
  totalPretermBirths: z.number().nullable().optional(),
  totalAbortions: z.number().nullable().optional(),
  ectopic: z.number().nullable().optional(),
  totalLivingChildren: z.number().nullable().optional(),
  totalMiscarriages: z.number().nullable().optional(),
  
});

export type ObstetricSummary = z.infer<typeof ObstetricSummarySchema>;

export const CurrentPregnancySchema = z.object({
  lmpDate: z.string().nullable().optional(),
  eddDate: z.string().nullable().optional(),
  scanEDD: z.string().nullable().optional(),
  endDate: z.string().nullable().optional(),
  outCome: z.string().nullable().optional(),
});

export type CurrentPregnancy = z.infer<typeof CurrentPregnancySchema>;

