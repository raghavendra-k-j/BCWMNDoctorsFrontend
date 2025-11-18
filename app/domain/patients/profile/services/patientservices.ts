import { api } from "@/infra/api/api";
import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import type { WomanRegistration, MedicalHistory } from "../models/patientmodel";
import {getuserprofiledetailsEndpoint,fetchMedicalHistoryEndpoint} from "@/features/shared/endpoints/patient";
export const fetchWomanData = async (patientId: string): Promise<WomanRegistration> => {
  try {
    const response = await api.client.get(getuserprofiledetailsEndpoint(Number(patientId)));
    const d = response.data;

    return {
      womanId: d.patientId?.toString(),
      womanName: d.name,
      photoUrl: d.profilePictureUrl,
      hospitalNo: d.hospitalNo,
      dob: d.dob,
      age: d.age,
      occupation: d.occupation,
      phonePrimary: d.phone,
      phoneSecondary: d.phoneSecondary,
      whatsappNo: d.whatsappNumber,
      email: d.email,
      addressLine1: d.addressLine1,
      addressLine2: d.addressLine2,
      city: d.city,
      state: d.state,
      country: d.country,
      pincode: d.pincode,
      bloodGroup: d.bloodGroup,
      bloodRhFactor: d.bloodRhFactor,
      husbandName: d.husbandName,
      husbandOccupation: d.husbandOccupation,
      husbandBloodGroup: d.husbandBloodGroup,
      emergencyContactName: d.emergencyContactName,
      emergencyContactNo: d.emergencyContactPhone,
      emergencyRelationship: d.emergencyContactRelationship,
      allergies: d.allergies,
      regRiskFactors: d.riskFactors,
      planOfManagement: d.planOfManagement,
      basicComments: d.comments,
      pregnancyStatus: d.pregnancyStatus,
      height: d.height,
      weight: d.weight,
      consultantIncharge: d.consultantIncharge,
      createdAt: d.createdAt,
      updatedAt: d.updatedAt,
    };
  } catch (error) {
    const appError = AppError.fromAny(error);
    logger.error("Error fetching woman details", appError);
    throw appError;
  }
};

// ✅ NEW: Fetch Medical History from separate endpoint
export const fetchMedicalHistory = async (medWomanid: string): Promise<MedicalHistory | null> => {
  try {
    const response = await api.client.get(fetchMedicalHistoryEndpoint(Number(medWomanid)));
    const data = response.data;
    
    // API returns an array, we take the first item (most recent)
    if (Array.isArray(data) && data.length > 0) {
      return data[0];
    }
    
    return null;
  } catch (error) {
    const appError = AppError.fromAny(error);
    logger.error("Error fetching medical history", appError);
    throw appError;
  }
};