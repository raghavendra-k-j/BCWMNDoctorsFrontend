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

// ✅ NEW: Separate interface for Medical History
export interface MedicalHistory {
  id: number;
  medWomanid: string;
  medPasthistory: string | null;
  medPersonalhistory: string | null;
  medFamilyhistory: string | null;
  medPresentmedication: string | null;
  createdAt: string;
  updatedAt: string;
  createdBy: number;
  updatedBy: number;
  facilityId: number;
  branchId: number;
}