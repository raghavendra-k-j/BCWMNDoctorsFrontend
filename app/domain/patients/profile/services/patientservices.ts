import { api } from "@/infra/api/api";
import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import type { WomanRegistration } from "../models/patientmodel";
import { getuserprofiledetailsEndpoint,getMedicalHistoryEndpoint } from "@/features/shared/endpoints/patient";
import { ResEither } from "@/core/utils/res-either";
import { parseApiError } from "@/infra/api/api-error-utils";
import { MedicalHistorySchema } from "../models/zodmodels";
import type { MedicalHistory, ObstetricSummary,ObstetricHistory} from "../models/zodmodels";
import { ObstetricSummarySchema,ObstetricHistoryListSchema } from "@/domain/patients/profile/models/zodmodels";
export const fetchWomanData = async (
  patientId: string
): Promise<WomanRegistration> => {
  try {
    const response = await api.client.get(
      getuserprofiledetailsEndpoint(Number(patientId))
    );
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
      whatsappNo: d.whatsappNo,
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
      basicComments: d.basicComments,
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




export async function fetchMedicalHistory(
  patientId: string
): Promise<ResEither<AppError, MedicalHistory>> {
  try {
    const response = await api.client.get(
      getMedicalHistoryEndpoint(Number(patientId))
    );

    const parsed = MedicalHistorySchema.parse(response.data);
    return ResEither.data(parsed);
  } catch (error) {
    logger.error("Error fetching medical history:", error);
    return ResEither.error(parseApiError(error));
  }
}



export async function fetchObstetricHistory(
    patientId: string
): Promise<ResEither<AppError, ObstetricHistory[]>> {
    try {
        const response = await api.client.get(
            `/dev/api/patients/obstetrichistory/${patientId}`
        );
        //const history = response.data ?? [];
        const summary = ObstetricHistoryListSchema.parse(response.data);
        return ResEither.data(summary);
    }
    catch (error) {
        logger.error("Error fetching obstetric history:", error);
        const appError = parseApiError(error);
        return ResEither.error(appError);
    }
}


/**
 * Fetch obstetric summary by patient ID
 */
export async function fetchObstetricSummary(
  patientId: string
): Promise<ResEither<AppError, ObstetricSummary>> {
  try {
    const response = await api.client.post(
      `/dev/api/patients/obstetricsummary/${patientId}/query`
    );
    
    // Validate and parse the response
    const summary = ObstetricSummarySchema.parse(response.data);
    return ResEither.data(summary);
  } catch (error) {
    logger.error("Error fetching obstetric summary:", error);
    const appError = parseApiError(error);
    return ResEither.error(appError);
  }
}