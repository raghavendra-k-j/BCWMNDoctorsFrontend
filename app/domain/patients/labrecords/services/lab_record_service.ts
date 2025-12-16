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

// domain/patients/labrecords/services/lab_record_service.ts
import {
  type LabRecord,
  PatientUploadedReportSchema,
} from "../models/lab_record_model";


type GetLabRecordsRequest = {
  patientId: string;
  pageNumber: number;
  pageSize: number;
};

export async function getLabRecords(
  requestBody: GetLabRecordsRequest
): Promise<ResEither<AppError, LabRecordListResponse>> {
  try {
    const { patientId, pageNumber, pageSize } = requestBody;

    const response = await api.client.get(
      `/dev/api/patient/patientuploadedreport/${patientId}`
    );

    const parsedArray = PatientUploadedReportSchema.array().parse(
      response.data
    );

    /**
     * Map backend → UI model
     */
    const mapped: LabRecord[] = parsedArray.map(item => ({
      id: item.id,
      reportType: item.fileType ?? "Unknown",
      reportName: item.fileUrl ?? "Unnamed Report",
      reportUrl: item.fileUrl,
      reportDoneAt: new Date(item.uploadDate),
      reportDoneFacilityName: item.facilityName ?? "-",
      reportDoneLocation: "Internal", // backend does not send this
    }));

    /**
     * Client-side pagination
     */
    const start = pageNumber * pageSize;
    const end = start + pageSize;

    const pagedResponse: LabRecordListResponse = {
      content: mapped.slice(start, end),
      totalElements: mapped.length,
      pageNumber,
      pageSize,
    };

    return ResEither.data(
      LabRecordListResponseSchema.parse(pagedResponse)
    );
  } catch (err) {
    logger.error("Error fetching lab records:", err);
    return ResEither.error(parseApiError(err));
  }
}
