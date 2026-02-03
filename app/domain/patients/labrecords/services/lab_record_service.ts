// domain/patients/labrecords/services/lab_record_service.ts
import { LabRecordListResponseSchema, type LabRecordListResponse } from "../models/lab_record_model";
import { ResEither } from "@/core/utils/res-either";
import { api } from "@/infra/api/api";
import { logger } from "@/core/utils/logger";
import { parseApiError } from "@/infra/api/api-error-utils";
import { AppError } from "@/core/error/app-error";
import { z } from "zod";

/* ----------------------------- Dummy Data ----------------------------- */
const dummyLabRecordsResponse: LabRecordListResponse = {
  content: [
    {
      id: 1,
      reportType: "Blood Test",
      reportName: "blood-test.pdf",
      reportUrl: "/sample-reports/blood-test.pdf",
      reportDoneAt: new Date("2025-10-01T10:00:00Z"),
      updatedAt: new Date("2025-10-01T10:00:00Z"),
      reportDoneFacilityName: "City Hospital Lab",
      reportDoneLocation: "Internal",
    },
    {
      id: 2,
      reportType: "X-Ray",
      reportName: "chest-xray.pdf",
      reportUrl: "/sample-reports/chest-xray.pdf",
      reportDoneAt: new Date("2025-09-27T14:30:00Z"),
      updatedAt: new Date("2025-09-27T14:30:00Z"),
      reportDoneFacilityName: "Sunrise Diagnostics",
      reportDoneLocation: "External",
    },
    {
      id: 3,
      reportType: "Urine Analysis",
      reportName: "urine-analysis.pdf",
      reportUrl: "/sample-reports/urine-analysis.pdf",
      reportDoneAt: new Date("2025-09-18T09:00:00Z"),
      updatedAt: new Date("2025-09-18T09:00:00Z"),
      reportDoneFacilityName: "Metro Labs",
      reportDoneLocation: "Internal",
    },
    {
      id: 4,
      reportType: "MRI Scan",
      reportName: "brain-mri.pdf",
      reportUrl: "/sample-reports/brain-mri.pdf",
      reportDoneAt: new Date("2025-08-15T11:30:00Z"),
      updatedAt: new Date("2025-08-15T11:30:00Z"),
      reportDoneFacilityName: "Advanced Imaging Center",
      reportDoneLocation: "External",
    },
    {
      id: 5,
      reportType: "ECG",
      reportName: "ecg-report.pdf",
      reportUrl: "/sample-reports/ecg-report.pdf",
      reportDoneAt: new Date("2025-07-22T09:15:00Z"),
      updatedAt: new Date("2025-07-22T09:15:00Z"),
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

// export async function getLabRecords(
//   requestBody: any
// ): Promise<ResEither<AppError, any>> {
//   try {
//     const { patientId, pageNumber, pageSize, sortBy, sortDirection } = requestBody;

//     const body = {
//       page: pageNumber,
//       size: pageSize,
//       reportType: requestBody.reportType || "",
//       reportName: requestBody.reportName || "",
//       reportDoneFacilityName: requestBody.reportDoneFacilityName || "",
//       reportDoneLocation: requestBody.reportDoneLocation || "",
//       fromDate: requestBody.fromDate || "",
//       toDate: requestBody.toDate || "",
//       sortBy: sortBy || "reportName",
//       sortDirection: sortDirection || "ascending"
//     };

//     const response = await api.client.post(
//       `/dev/api/patient/patientuploadedreport/patients/${patientId}/uploaded-reports/search`,
//       body // <-- pass the JSON body here
//     );

//     const parsedArray = PatientUploadedReportSchema.array().parse(response.data);

//     return ResEither.data(parsedArray);
//   } catch (err) {
//     logger.error("Error fetching lab records:", err);
//     return ResEither.error(parseApiError(err));
//   }
// }


// In lab_record_service.ts
export async function getLabRecords(
  requestBody: any
): Promise<ResEither<AppError, any>> {
  try {
    const { patientId, pageNumber, pageSize, sortBy, sortDirection } = requestBody;

    const body = {
      page: pageNumber,
      size: pageSize,
      reportType: requestBody.reportType || "",
      reportName: requestBody.reportName || "",
      reportDoneFacilityName: requestBody.reportDoneFacilityName || "",
      reportDoneLocation: requestBody.reportDoneLocation || "",
      fromDate: requestBody.fromDate || "",
      toDate: requestBody.toDate || "",
      sortBy: sortBy || "reportName",
      sortDirection: sortDirection || "ascending"
    };

    const response = await api.client.post(
      `/dev/api/patient/patientuploadedreport/patients/${patientId}/uploaded-reports/search`,
      body
    );

    // Create schema for the API response structure
    const ApiResponseSchema = z.object({
      content: PatientUploadedReportSchema.array(),
      page: z.number(),
      size: z.number(),
      totalElements: z.number(),
      totalPages: z.number(),
      last: z.boolean(),
    });

    // Parse the full response object
    const parsedResponse = ApiResponseSchema.parse(response.data);

    // Transform to your UI format if needed
    const labRecordListResponse: LabRecordListResponse = {
      content: parsedResponse.content.map(report => ({
        id: report.id,
        reportType: report.fileType || "Unknown",
        reportName: report.reportOriginalName || "Unnamed Report",
        reportUrl: report.fileUrl,
        reportDoneAt: new Date(report.uploadDate),
        updatedAt: report.updatedDate
          ? new Date(report.updatedDate)
          : new Date(report.uploadDate),
        reportDoneFacilityName: report.facilityName || "Unknown Facility",
        //reportDoneLocation: report.reportDoneLocation,
        reportDoneLocation:
          report.reportDoneLocation?.toLowerCase() === "internal"
            ? "Internal"
            : "External",
        //reportDoneLocation: "Internal",
      })),
      totalElements: parsedResponse.totalElements,
      pageNumber: parsedResponse.page,
      pageSize: parsedResponse.size,
    };

    return ResEither.data(labRecordListResponse);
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
