// src/domain/patients/reports_upload/services/services.ts
import type { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { api } from "@/infra/api/api";
import { facilityConfig } from "@/core/config/facility-config";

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
} from "../models/model";

const API_BASE_URL = "http://45.194.46.34:20040/dev/api/patient/patientuploadedreport";

/**
 * Fetch existing reports for an appointment
 */
export async function fetchPatientReportsByAppointment(
  appointmentId: string
): Promise<ResEither<AppError, PatientUploadedReportResponse[]>> {
  try {
    const response = await api.client.get(`${API_BASE_URL}/patientuploadedreport/${appointmentId}`);
    const raw = response.data;
    try {
      const parsed = PatientUploadedReportsArraySchema.parse(raw);
      return ResEither.data(parsed);
    } catch (parseErr) {
      // Response doesn't match the detailed schema (legacy/simplified backend).
      // Return the raw payload instead and let the caller/store handle mapping.
      return ResEither.data(raw as any);
    }
  } catch (error) {
    const appError = (error as AppError) ?? { message: "Unknown error" } as AppError;
    return ResEither.error(appError);
  }
}

/**
 * Upload a single file to get the URL
 */
export async function uploadFileToServer(
  file: File
): Promise<ResEither<AppError, FileUploadResponse>> {
  try {
    const formData = new FormData();
    formData.append("file", file);
    
    const response = await api.client.post(`/dev/api/patient/patientuploadedreport/upload/100`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
        accept: "*/*",
      },
    });

    const raw = response.data;
    const parsed = FileUploadResponseSchema.parse(raw);
    return ResEither.data(parsed);
  } catch (error) {
    const appError = (error as AppError) ?? { message: "File upload failed" } as AppError;
    return ResEither.error(appError);
  }
}

/**
 * Create patient uploaded reports
 */
export async function createPatientReports(
  reports: PatientUploadedReportDTO[]
): Promise<ResEither<AppError, ReportUploadResponse>> {
  try {
    const branchId = facilityConfig.branchId;

    // Inject branchId into every report → mandatory
    const reportsWithBranch = reports.map(r => ({
      ...r,
      branchId,
    }));

    const response = await api.client.post(API_BASE_URL, reportsWithBranch, {
      headers: {
        "Content-Type": "application/json",
        accept: "*/*",
      },
    });

    const raw = response.data;
    try {
      const parsed = ReportUploadResponseSchema.parse(raw);
      return ResEither.data(parsed);
    } catch {
      return ResEither.data({
        status: "success",
        message: "Reports created successfully",
        totalReports: reports.length,
      });
    }
  } catch (error) {
    const appError = (error as AppError) ?? { message: "Create reports failed" };
    return ResEither.error(appError);
  }
}

/**
 * Update existing patient uploaded report
 */
export async function updatePatientReport(
  id: number,
  updateData: PatientUploadedReportUpdateDTO
): Promise<ResEither<AppError, ReportUploadResponse>> {
  try {
    const response = await api.client.post(
      `/dev/api/patient/patientuploadedreport/${id}/update`,
      updateData,
      {
        headers: {
          "Content-Type": "application/json",
          accept: "*/*",
        },
      }
    );

    const raw = response.data;
    try {
      const parsed = ReportUploadResponseSchema.parse(raw);
      return ResEither.data(parsed);
    } catch {
      return ResEither.data({
        status: "success",
        message: "Report updated successfully",
        totalReports: 1,
      } as ReportUploadResponse);
    }
  } catch (error) {
    const appError = (error as AppError) ?? { message: "Update report failed" } as AppError;
    return ResEither.error(appError);
  }
}

/**
 * Complete upload flow: Upload file + Create/Update report (upsert)
 */
export async function uploadReportComplete(
  file: File | null,
  reportData: {
    appointmentId: string;
    reportType: string;
    dateOfTest: string;
    facilityName: string;
    testSource: string;
    description?: string;
    branchId: number;
    patientId: string; // Changed from optional to required
    visitId?: number;
    doctorId?: number;
    reportId?: number; // If present, we're editing
    existingReportUrl?: string; // Keep existing URL if no new file
  }
): Promise<ResEither<AppError, ReportUploadResponse>> {
  try {
    let reportUrl = reportData.existingReportUrl || "";

    // Only upload new file if provided
    if (file) {
      const uploadRes = await uploadFileToServer(file);
      if (!uploadRes.isData()) {
        return ResEither.error(uploadRes.getError());
      }
      const uploadResult = uploadRes.getData();
      reportUrl = uploadResult.url;
    }

    // If we're editing (reportId exists), use update endpoint
    if (reportData.reportId) {
      const updateDTO: PatientUploadedReportUpdateDTO = {
        patientUploadedReportId: reportData.reportId,
        appointmentId: parseInt(reportData.appointmentId),
        branchId: reportData.branchId,
        patientId: parseInt(reportData.patientId), // Added patientId parsing
        visitId: reportData.visitId,
        doctorId: reportData.doctorId,
        visitType: "string",
        reportType: reportData.reportType,
        reportUrl: reportUrl,
        reportDoneAt: new Date(reportData.dateOfTest).toISOString(),
        reportDoneLocation: reportData.testSource,
        reportDoneFacilityName: reportData.facilityName,
        reviewedAt: new Date().toISOString(),
        description: reportData.description,
        doctorComments: "",
      };

      const updateRes = await updatePatientReport(reportData.reportId, updateDTO);
      if (!updateRes.isData()) {
        return ResEither.error(updateRes.getError());
      }
      return ResEither.data(updateRes.getData());
    } else {
      // Create new report
      const dto: PatientUploadedReportDTO = {
        branchId: reportData.branchId,
        appointmentId: reportData.appointmentId,
        reportType: reportData.reportType,
        reportUrl: reportUrl,
        reportDoneAt: new Date(reportData.dateOfTest).toISOString(),
        //reportDoneAt: reportData.dateOfTest, // send YYYY-MM-DD as-is
        reportDoneLocation: reportData.testSource,
        reportDoneFacilityName: reportData.facilityName,
        description: reportData.description || "",
        patientId: parseInt(reportData.patientId), // Added patientId parsing
      };

      const createRes = await createPatientReports([dto]);
      if (!createRes.isData()) {
        return ResEither.error(createRes.getError());
      }
      return ResEither.data(createRes.getData());
    }
  } catch (error) {
    const appError = (error as AppError) ?? { message: "Upload flow failed" } as AppError;
    return ResEither.error(appError);
  }
}

export async function deletePatientUploadedReport(
  id: number
): Promise<ResEither<AppError, any>> {
  try {
    const response = await api.client.post(
      `/dev/api/patient/patientuploadedreport/${id}/delete`
    );

    return ResEither.data(response.data);
  } catch (error) {
    const appError = error as AppError;
    return ResEither.error(appError);
  }
}