export interface WomanRegistration {
  womanId: string;
  womanName: string;
  photoUrl?: string | null;
  hospitalNo?: string | null;
  dob?: string | null;
  age?: number | null;
  occupation?: string | null;
  addressLine1?: string | null;
  addressLine2?: string | null;
  pincode?: number | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  phonePrimary?: string | null;
  phoneSecondary?: string | null;
  whatsappNo?: string | null;
  email?: string | null;
  bloodGroup?: number | null;
  bloodRhFactor?: number | null;
  husbandName?: string | null;
  husbandOccupation?: string | null;
  husbandBloodGroup?: number | null;
  emergencyContactName?: string | null;
  emergencyContactNo?: string | null;
  emergencyRelationship?: string | null;
  allergies?: string | null;
  regRiskFactors?: string | null;
  height?: number | null;
  weight?: number | null;
  womanAllRisks?: string | null;
  planOfManagement?: string | null;
  pregnancyStatus?: number | null;
  basicComments?: string | null;
  consultantIncharge?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}
// src/domain/patients/profile/models/medicalhistorymodel.ts
export interface MedicalHistory {
  medHistoryId: number;
  branchId: number;
  patientId: number;
  pastHistory?: string | null;
  pastHistoryHasRisk?: boolean;
  personalHistory?: string | null;
  personalHistoryHasRisk?: boolean;
  familyHistory?: string | null;
  familyHistoryHasRisk?: boolean;
  presentMedication?: string | null;
  allergies?: string | null;
  surgicalHistory?: string | null;
  createdAt?: string | null;
  creator?: {
    staffId: number;
    firstName: string;
    lastName: string;
    email: string;
  };
  updatedAt?: string | null;
  updater?: {
    staffId: number;
    firstName: string;
    lastName: string;
    email: string;
  };
}

export interface ObstetricHistory {
  obstetricHistoryId: number;
  patientId: number;
  pregnancyNo: number;
  pregnancyYear?: string | null;
  pregnancyOutcome?: string | null;
  gestationalAge?: string | null;
  modeOfDelivery?: string | null;
  babyGender?: string | null;
  babyWeight?: string | null;
  risks?: string | null;
  remarks?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export interface WomanRegistration {
  womanId: string;
  womanName: string;
  photoUrl?: string | null;
  hospitalNo?: string | null;
  dob?: string | null;
  age?: number | null;
  occupation?: string | null;
  addressLine1?: string | null;
  addressLine2?: string | null;
  pincode?: number | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  phonePrimary?: string | null;
  phoneSecondary?: string | null;
  whatsappNo?: string | null;
  email?: string | null;
  bloodGroup?: number | null;
  bloodRhFactor?: number | null;
  husbandName?: string | null;
  husbandOccupation?: string | null;
  husbandBloodGroup?: number | null;
  emergencyContactName?: string | null;
  emergencyContactNo?: string | null;
  emergencyRelationship?: string | null;
  allergies?: string | null;
  regRiskFactors?: string | null;
  height?: number | null;
  weight?: number | null;
  womanAllRisks?: string | null;
  planOfManagement?: string | null;
  pregnancyStatus?: number | null;
  basicComments?: string | null;
  consultantIncharge?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}
