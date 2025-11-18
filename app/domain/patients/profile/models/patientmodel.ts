export interface WomanRegistration {
  womanId: string;
  womanName: string;
  photoUrl?: string | null; // ✅ allow null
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
  height?: number | null;   // in cm
  weight?: number | null;   // in kg
  womanAllRisks?: string | null;
  planOfManagement?: string | null;
  pregnancyStatus?: number | null;
  basicComments?: string | null;
  consultantIncharge?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
    // ✅ NEW MEDICAL HISTORY FIELDS
  pastHistory?: string | null;
  personalHistory?: string | null;
  familyHistory?: string | null;
  presentMedication?: string | null;
}
