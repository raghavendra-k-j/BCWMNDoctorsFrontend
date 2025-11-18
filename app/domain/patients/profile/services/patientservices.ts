import type { WomanRegistration } from "../models/patientmodel";

export const fetchWomanData = async (email: string): Promise<WomanRegistration> => {
  await new Promise((res) => setTimeout(res, 1000)); // simulate API delay

  return {
    womanId: "W-0001",
    womanName: "Sarah Johnson",
    photoUrl: null,
    hospitalNo: "H-1234",
    dob: "1985-05-15",
    age: 39,
    occupation: "Teacher",
    addressLine1: "123 Main Street",
    addressLine2: "Apt 4B",
    city: "New York",
    state: "NY",
    country: "USA",
    pincode: 10001,
    phonePrimary: "(555) 123-4567",
    whatsappNo: "(555) 123-4567",
    email: "sarah.johnson@example.com",
    height: 165,   // add
  weight: 62,
    bloodGroup: 1,
    bloodRhFactor: 1,
    husbandName: "John Johnson",
    husbandOccupation: "Engineer",
    emergencyContactName: "Mary Smith",
    emergencyContactNo: "(555) 987-6543",
    emergencyRelationship: "Sister",
    allergies: "Penicillin",
    planOfManagement: "Regular antenatal visits",
    basicComments: "First visit, stable condition.",
    consultantIncharge: "Dr. Emily Clark",
    createdAt: "2025-11-03T08:00:00Z",
    updatedAt: "2025-11-03T09:00:00Z",
  };
};
