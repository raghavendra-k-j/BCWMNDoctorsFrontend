// src/services/patientService.ts
import type { PatientData } from "../models/patientmodel.ts";


export const fetchPatientData = async (patientEmail: string): Promise<PatientData> => {
  await new Promise((res) => setTimeout(res, 1000)); // mock delay

  return {
    patientId: "P-12345",
    personalInfo: { firstName: "Sarah", lastName: "Johnson", dateOfBirth: "1985-05-15" },
    contactDetails: {
      phone: "(555) 123-4567",
      email: "sarah.johnson@example.com",
      address: { street: "123 Main Street", city: "New York", state: "NY", zipCode: "10001" },
    },
    emergencyContact: { name: "John Johnson", phone: "(555) 987-6543" },
    medicalHistory: {
      chiefComplaint: "Headache and dizziness",
      historyOfPresentIllness: "Symptoms started 2 weeks ago",
      pastMedicalHistory: ["Asthma", "Chickenpox"],
      pastSurgicalHistory: ["Appendectomy 2010", "Tonsillectomy 2005"],
      obstetricGynacHistory: "G2P1, normal delivery",
      medications: ["Paracetamol"],
      allergies: ["Penicillin"],
      familyHistory: "Father has hypertension",
      socialHistory: "Non-smoker, occasional alcohol",
      systemReview: "Normal",
    },
  };
};
