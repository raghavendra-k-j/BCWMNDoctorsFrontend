// domain/patients/labrecords/services/lab_record_service.ts
import { LabRecordListResponseSchema, type LabRecordListResponse } from "../models/lab_record_model";
import { ResEither } from "@/core/utils/res-either";
import { api } from "@/infra/api/api";
import { logger } from "@/core/utils/logger";
import { parseApiError } from "@/infra/api/api-error-utils";
import { AppError } from "@/core/error/app-error";

/* ----------------------------- Dummy Data ----------------------------- */
const dummyLabRecordsResponse: LabRecordListResponse = {
  content: [
    {
      id: 1,
      reportType: "Blood Test",
      reportName: "blood-test.pdf",
      reportUrl: "/sample-reports/blood-test.pdf",
      reportDoneAt: new Date("2025-10-01T10:00:00Z"),
      reportDoneFacilityName: "City Hospital Lab",
      reportDoneLocation: "Internal",
    },
    {
      id: 2,
      reportType: "X-Ray",
      reportName: "chest-xray.pdf",
      reportUrl: "/sample-reports/chest-xray.pdf",
      reportDoneAt: new Date("2025-09-27T14:30:00Z"),
      reportDoneFacilityName: "Sunrise Diagnostics",
      reportDoneLocation: "External",
    },
    {
      id: 3,
      reportType: "Urine Analysis",
      reportName: "urine-analysis.pdf",
      reportUrl: "/sample-reports/urine-analysis.pdf",
      reportDoneAt: new Date("2025-09-18T09:00:00Z"),
      reportDoneFacilityName: "Metro Labs",
      reportDoneLocation: "Internal",
    },
    {
      id: 4,
      reportType: "MRI Scan",
      reportName: "brain-mri.pdf",
      reportUrl: "/sample-reports/brain-mri.pdf",
      reportDoneAt: new Date("2025-08-15T11:30:00Z"),
      reportDoneFacilityName: "Advanced Imaging Center",
      reportDoneLocation: "External",
    },
    {
      id: 5,
      reportType: "ECG",
      reportName: "ecg-report.pdf",
      reportUrl: "/sample-reports/ecg-report.pdf",
      reportDoneAt: new Date("2025-07-22T09:15:00Z"),
      reportDoneFacilityName: "City Hospital Lab",
      reportDoneLocation: "Internal",
    },
  ],
  totalElements: 5,
  pageNumber: 0,
  pageSize: 10,
};

export async function getLabRecords(
  requestBody: any
): Promise<ResEither<AppError, any>> {
  try {
    // TODO: Remove dummy data when endpoint is ready
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Return dummy data for now
    logger.info("Using dummy lab records data (endpoint not ready)");
    return ResEither.data(dummyLabRecordsResponse);

    // Uncomment below when endpoint is ready:
    /*
    const response = await api.client.post(
      `/dev/api/v2/lab-records/query`,
      requestBody
    );

    const parsed = LabRecordListResponseSchema.parse(response.data);
    return ResEither.data(parsed);
    */

  } catch (err) {
    logger.error("Error querying lab records:", err);
    return ResEither.error(parseApiError(err));
  }
}