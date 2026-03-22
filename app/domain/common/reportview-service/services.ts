import { api } from "@/infra/api/api";
import { ResEither } from "@/core/utils/res-either";
import { AppError } from "@/core/error/app-error";
import { parseApiError } from "@/infra/api/api-error-utils";
import { toAppError } from "@/core/error/app-error-factory";
import { PatientUploadedReportEndpoints } from "@/features/shared/endpoints/reportview-endpoint";
import { PatientUploadedReportsSchema, type PatientUploadedReport } from "../models/reportview-model";


export class PatientUploadedReportService {
  static async getReportsByAppointmentId(
    appointmentId: number | string
  ): Promise<ResEither<AppError, PatientUploadedReport[]>> {
    try {
      const url = PatientUploadedReportEndpoints.getReportsByAppointmentId(appointmentId);
      const response = await api.client.get(url);
      
      const parsed = PatientUploadedReportsSchema.safeParse(response.data);
      if (!parsed.success) {
        console.error("Patient reports parse error:", parsed.error);
        return ResEither.error(toAppError(new Error("Invalid patient reports data")));
      }

      return ResEither.data(parsed.data);
    } catch (error) {
      return ResEither.error(parseApiError(error));
    }
  }

  static async downloadReport(reportId: number | string): Promise<Blob> {
    const url = PatientUploadedReportEndpoints.viewReport(reportId);
    const response = await api.client.get(url, {
      responseType: "blob",
    });
    return response.data;
  }
}
