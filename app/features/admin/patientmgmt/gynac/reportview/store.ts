import { makeObservable, observable, action, runInAction } from "mobx";
import { DataState } from "@/ui/utils/data-state";
import { AppError } from "@/core/error/app-error";
import { PatientUploadedReportService } from "@/domain/common/reportview-service/services";
import type { PatientUploadedReport } from "@/domain/common/models/reportview-model";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
export class PatientUploadedReportStore {
  reportsState: DataState<PatientUploadedReport[]> = DataState.init();

  constructor() {
    makeObservable(this, {
      reportsState: observable.ref,
      loadReports: action,
    });
  }

  async loadReports(appointmentId: number | string) {
    if (this.reportsState.isLoading) return;

    runInAction(() => {
      this.reportsState = DataState.loading();
    });

    try {
      const result = await PatientUploadedReportService.getReportsByAppointmentId(appointmentId);

      runInAction(() => {
        if (result.isError()) {
          this.reportsState = DataState.error(result.getError());
        } else {
          this.reportsState = DataState.data(result.getData());
        }
      });
    } catch (error) {
      runInAction(() => {
        this.reportsState = DataState.error(AppError.fromAny(error));
      });
    }
  }

  async refreshReports(appointmentId: number | string) {
    runInAction(() => {
      this.reportsState = DataState.loading();
    });

    try {
      const result = await PatientUploadedReportService.getReportsByAppointmentId(appointmentId);

      runInAction(() => {
        if (result.isError()) {
          this.reportsState = DataState.error(result.getError());
        } else {
          this.reportsState = DataState.data(result.getData());
        }
      });
    } catch (error) {
      const appError = toAppError
      runInAction(() => {
        this.reportsState = DataState.error(AppError.fromAny(error));
      });
    }
  }

  async viewReport(reportId: number | string) {
    try {
      const blob = await PatientUploadedReportService.downloadReport(reportId);
      const url = window.URL.createObjectURL(blob);
      window.open(url, "_blank");

      // Clean up object URL after a delay
      setTimeout(() => window.URL.revokeObjectURL(url), 60000);
    } catch (error) {
      logger.error("Failed to view report", error);
    }
  }
}
