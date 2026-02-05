// domain/patients/labrecords/services/lab_record_service.ts
import { LabRecordListResponseSchema, type LabRecordListResponse } from "../models/lab_record_model";
import { ResEither } from "@/core/utils/res-either";
import { api } from "@/infra/api/api";
import { logger } from "@/core/utils/logger";
import { parseApiError } from "@/infra/api/api-error-utils";
import { AppError } from "@/core/error/app-error";




export async function getLabRecords(
  requestBody: any
): Promise<ResEither<AppError, LabRecordListResponse>> {
  try {
    const { patientId } = requestBody;

    const response = await api.client.post(
      `/dev/api/patient/patientuploadedreport/patients/${patientId}/uploaded-reports/search`,
      requestBody
    );

    const parsed = LabRecordListResponseSchema.parse(response.data);
    return ResEither.data(parsed);

  } catch (err) {
    logger.error("Error fetching lab records:", err);
    return ResEither.error(parseApiError(err));
  }
}




export async function viewLabReport(
  reportId: number
): Promise<Blob> {
  const response = await api.client.get(
    `/dev/api/patient/patientuploadedreport/viewreport/${reportId}`,
    {
      responseType: "blob", // ✅ VERY IMPORTANT
    }
  );

  return response.data;
}
