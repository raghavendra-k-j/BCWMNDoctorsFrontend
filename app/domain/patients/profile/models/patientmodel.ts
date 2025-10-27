// src/models/patient.ts

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
}

export interface ContactDetails {
  phone: string;
  email: string;
  address: Address;
}

export interface EmergencyContact {
  name: string;
  phone: string;
}

export interface PersonalInfo {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
}

export interface MedicalHistory {
  chiefComplaint?: string;
  historyOfPresentIllness?: string;
  pastMedicalHistory?: string[];
  pastSurgicalHistory?: string[];
  obstetricGynacHistory?: string;
  medications?: string[];
  allergies?: string[];
  familyHistory?: string;
  socialHistory?: string;
  systemReview?: string;
}

export interface PatientData {
  patientId: string;
  personalInfo: PersonalInfo;
  contactDetails: ContactDetails;
  emergencyContact: EmergencyContact;
  medicalHistory: MedicalHistory;
}
