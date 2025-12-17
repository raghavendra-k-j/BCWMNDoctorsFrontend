import type { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";
import { api } from "@/infra/api/api";
import { facilityConfig } from "@/core/config/facility-config";

import {
  getLabReportById,
  uploadLabReporttoServer,
  createPatientUploadedReportEndpoint,
  editPatientUploadedReportEndpoint,
  deletePatientUploadedReportEndpoint,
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
    const appError =
      (error as AppError) ?? ({ message: "Unknown error" } as AppError);
    return ResEither.error(appError);
  }
}

/* ======================================================
   Upload file to server (uses patientId)
====================================================== */
export async function uploadFileToServer(
  file: File,
  patientId: number
): Promise<ResEither<AppError, FileUploadResponse>> {
  try {
    const formData = new FormData();
    formData.append("file", file);

    const response = await api.client.post(
      uploadLabReporttoServer(patientId),
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
          accept: "*/*",
        },
      }
    );

    const raw = response.data;
    const parsed = FileUploadResponseSchema.parse(raw);
    return ResEither.data(parsed);
  } catch (error) {
    const appError =
      (error as AppError) ?? ({ message: "File upload failed" } as AppError);
    return ResEither.error(appError);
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

    const reportsWithBranch = reports.map((r) => ({
      ...r,
      branchId,
    }));

    const response = await api.client.post(
      createPatientUploadedReportEndpoint,
      reportsWithBranch,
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
        message: "Reports created successfully",
        totalReports: reports.length,
      });
    }
  } catch (error) {
    const appError =
      (error as AppError) ?? ({ message: "Create reports failed" } as AppError);
    return ResEither.error(appError);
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
    const appError =
      (error as AppError) ?? ({ message: "Update report failed" } as AppError);
    return ResEither.error(appError);
  }
}

/* ======================================================
   Upload + create/update report (COMPLETE FLOW)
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
    branchId: number;
    patientId: string;
    visitId?: number;
    doctorId?: number;
    reportId?: number;
    existingReportUrl?: string;
  }
): Promise<ResEither<AppError, ReportUploadResponse>> {
  try {
    let reportUrl = reportData.existingReportUrl || "";
    const patientId = parseInt(reportData.patientId);

    /* ---------- Upload file if provided ---------- */
    if (file) {
      const uploadRes = await uploadFileToServer(file, patientId);

      if (!uploadRes.isData()) {
        return ResEither.error(uploadRes.getError());
      }

      reportUrl = uploadRes.getData().url;
    }

    /* ---------- Edit existing report ---------- */
    if (reportData.reportId) {
      const updateDTO: PatientUploadedReportUpdateDTO = {
        patientUploadedReportId: reportData.reportId,
        appointmentId: parseInt(reportData.appointmentId),
        branchId: reportData.branchId,
        patientId,
        visitId: reportData.visitId,
        doctorId: reportData.doctorId,
        visitType: "string",
        reportType: reportData.reportType,
        reportUrl,
        reportDoneAt: new Date(reportData.dateOfTest).toISOString(),
        reportDoneLocation: reportData.testSource,
        reportDoneFacilityName: reportData.facilityName,
        reviewedAt: new Date().toISOString(),
        description: reportData.description,
        //doctorComments: "",
      };

      const updateRes = await updatePatientReport(
        reportData.reportId,
        updateDTO
      );

      if (!updateRes.isData()) {
        return ResEither.error(updateRes.getError());
      }

      return ResEither.data(updateRes.getData());
    }

    /* ---------- Create new report ---------- */
    const createDTO: PatientUploadedReportDTO = {
      branchId: reportData.branchId,
      appointmentId: reportData.appointmentId,
      reportType: reportData.reportType,
      reportUrl,
      reportDoneAt: new Date(reportData.dateOfTest).toISOString(),
      reportDoneLocation: reportData.testSource,
      reportDoneFacilityName: reportData.facilityName,
      description: reportData.description || "",
      patientId,
    };

    const createRes = await createPatientReports([createDTO]);

    if (!createRes.isData()) {
      return ResEither.error(createRes.getError());
    }

    return ResEither.data(createRes.getData());
  } catch (error) {
    const appError =
      (error as AppError) ?? ({ message: "Upload flow failed" } as AppError);
    return ResEither.error(appError);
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
    const appError = error as AppError;
    return ResEither.error(appError);
  }
}
