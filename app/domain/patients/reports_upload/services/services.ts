import type { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { api } from "@/infra/api/api";
import { facilityConfig } from "@/core/config/facility-config";
import { formatLocalDateTimeIso, formatStartOfDayIso } from "@/core/utils/date-fmt";
import { logger } from "@/core/utils/logger";
import { parseApiError } from "@/infra/api/api-error-utils";
import {
  getLabReportById,
  uploadLabReporttoServer,
  createPatientUploadedReportEndpoint,
  editPatientUploadedReportEndpoint,
  deletePatientUploadedReportEndpoint,
  downloadPatientReportEndpoint,
  getPatientUploadedReportDetailsEndpoint,
} from "@/features/shared/endpoints/patient";
import type {
  FileUploadResponse,
  PatientUploadedReportDTO,
  ReportUploadResponse,
  PatientUploadedReportResponse,
  PatientUploadedReportUpdateDTO,
} from "../models/model";
import {
  FileUploadResponseSchema,
  ReportUploadResponseSchema,
  PatientUploadedReportsArraySchema,
  PatientUploadedReportResponseSchema,
} from "../models/model";

/* ====================================================== 
   Fetch reports by appointment 
====================================================== */
export async function fetchPatientReportsByAppointment(
  appointmentId: string
): Promise<ResEither<AppError, PatientUploadedReportResponse[]>> {
  try {
    const response = await api.client.get(getLabReportById(appointmentId));
    const raw = response.data;

    try {
      const parsed = PatientUploadedReportsArraySchema.parse(raw);
      return ResEither.data(parsed);
    } catch {
      return ResEither.data(raw as any);
    }
  } catch (error) {
    return ResEither.error(error as AppError);
  }
}

/* ====================================================== 
   Fetch report details by ID 
====================================================== */
export async function fetchPatientReportDetails(
  patientId: string,
  reportId: number
): Promise<ResEither<AppError, PatientUploadedReportResponse>> {
  try {
    const response = await api.client.get(getPatientUploadedReportDetailsEndpoint(patientId, reportId));
    const raw = response.data;

    try {
      const parsed = PatientUploadedReportResponseSchema.parse(raw);
      return ResEither.data(parsed);
    } catch {
      return ResEither.data(raw as any);
    }
  } catch (error) {
    return ResEither.error(error as AppError);
  }
}

/* ====================================================== 
   Upload file to server 
====================================================== */
export async function uploadFileToServer(
  file: File,
  patientId: string,
  reportType: string
): Promise<ResEither<AppError, FileUploadResponse>> {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.client.post(
      uploadLabReporttoServer(patientId, reportType),
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
          accept: "*/*",
        },
      }
    );

    const parsed = FileUploadResponseSchema.parse(response.data);
    return ResEither.data(parsed);
  } catch (error) {
    return ResEither.error(error as AppError);
  }
}

/* ====================================================== 
   Create patient uploaded reports 
====================================================== */
export async function createPatientReports(
  reports: PatientUploadedReportDTO[]
): Promise<ResEither<AppError, ReportUploadResponse>> {
  try {
    const branchId = facilityConfig.branchId;
    const response = await api.client.post(
      createPatientUploadedReportEndpoint,
      reports.map((r) => ({ ...r })),
      {
        headers: {
          "Content-Type": "application/json",
          accept: "*/*",
        },
      }
    );

    const raw = response.data;
    try {
      return ResEither.data(ReportUploadResponseSchema.parse(raw));
    } catch {
      return ResEither.data({
        status: "success",
        message: "Reports created successfully",
        totalReports: reports.length,
      });
    }
  } catch (error) {
    return ResEither.error(error as AppError);
  }
}

/* ====================================================== 
   Update patient uploaded report 
====================================================== */
export async function updatePatientReport(
  id: number,
  updateData: PatientUploadedReportUpdateDTO
): Promise<ResEither<AppError, ReportUploadResponse>> {
  try {
    const response = await api.client.post(
      editPatientUploadedReportEndpoint(id),
      updateData,
      {
        headers: {
          "Content-Type": "application/json",
          accept: "*/*",
        },
      }
    );

    try {
      return ResEither.data(
        ReportUploadResponseSchema.parse(response.data)
      );
    } catch {
      return ResEither.data({
        status: "success",
        message: "Report updated successfully",
        totalReports: 1,
      });
    }
  } catch (error) {
    return ResEither.error(error as AppError);
  }
}

/* ====================================================== 
   Upload + Create / Edit (COMPLETE FLOW) 
====================================================== */
export async function uploadReportComplete(
  file: File | null,
  reportData: {
    appointmentId: string;
    reportType: string;
    dateOfTest: string;
    facilityName: string;
    testSource: string;
    description?: string;

    patientId: string;
    visitId?: number;
    doctorId?: string;
    reportId?: number;
    existingReportUrl?: string;
    existingReportName?: string;
    existingReportOriginalName?: string; // ✅ ADDED
  }
): Promise<ResEither<AppError, ReportUploadResponse>> {
  logger.debug("Patient Id: ", reportData.patientId);
  try {
    let reportUrl = reportData.existingReportUrl || "";
    let reportName = reportData.existingReportName || "";
    let reportOriginalName = reportData.existingReportOriginalName || ""; // ✅ ADDED
    const patientId = reportData.patientId;

    /* ---------- Upload file if provided ---------- */
    if (file) {
      const uploadRes = await uploadFileToServer(file, patientId, reportData.reportType);
      if (!uploadRes.isData()) {
        return ResEither.error(uploadRes.getError());
      }

      const uploaded = uploadRes.getData();
      reportName = uploaded.fileName;
      reportUrl = uploaded.filePath;
      reportOriginalName = file.name; // ✅ Store original filename with extension
    }

    /* ---------- EDIT ---------- */
    if (reportData.reportId) {
      const updateDTO: PatientUploadedReportUpdateDTO = {
        patientUploadedReportId: reportData.reportId,
        appointmentId: reportData.appointmentId,

        patientId,
        visitId: reportData.visitId,
        doctorId: reportData.doctorId,
        visitType: "string",
        reportType: reportData.reportType,
        reportName,
        reportUrl,
        reportOriginalName, // ✅ ADDED
        reportDoneAt: formatStartOfDayIso(reportData.dateOfTest),
        reportDoneLocation: reportData.testSource,
        reportDoneFacilityName: reportData.facilityName,
        reviewedAt: formatLocalDateTimeIso(new Date()),
        description: reportData.description,
      };

      return updatePatientReport(reportData.reportId, updateDTO);
    }

    /* ---------- CREATE ---------- */
    const createDTO: PatientUploadedReportDTO = {

      appointmentId: reportData.appointmentId,
      reportType: reportData.reportType,
      reportName,
      reportUrl,
      reportOriginalName, // ✅ ADDED
      reportDoneAt: formatStartOfDayIso(reportData.dateOfTest),
      reportDoneLocation: reportData.testSource,
      reportDoneFacilityName: reportData.facilityName,
      description: reportData.description ?? "",
      patientId: patientId,
    };

    return createPatientReports([createDTO]);
  } catch (error) {
    return ResEither.error(error as AppError);
  }
}

/* ====================================================== 
   Delete uploaded report 
====================================================== */
export async function deletePatientUploadedReport(
  id: number
): Promise<ResEither<AppError, any>> {
  try {
    const response = await api.client.post(
      deletePatientUploadedReportEndpoint(id)
    );
    return ResEither.data(response.data);
  } catch (error) {
    return ResEither.error(error as AppError);
  }
}

/* ====================================================== 
   Download uploaded report 
====================================================== */
export async function downloadPatientReport(
  reportId: number,
  fileName: string
): Promise<ResEither<AppError, void>> {
  try {
    logger.info("Downloading patient report", { reportId, fileName });

    const response = await api.client.get(
      downloadPatientReportEndpoint(reportId),
      {
        responseType: 'blob',
        headers: { 'accept': '*/*' }
      }
    );

    const blob = new Blob([response.data], {
      type: response.headers['content-type']
    });

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();

    link.parentNode?.removeChild(link);
    window.URL.revokeObjectURL(url);

    logger.info("Report download initiated successfully");
    return ResEither.data(undefined);
  } catch (error) {
    logger.error("Error downloading patient report:", error);
    const appError = parseApiError(error);
    return ResEither.error(appError);
  }
}