import { runInAction } from "mobx";
import { DataState } from "@/ui/utils/data-state";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { errorToast } from "@/ui/components/toast";
import { fetchVisitNumber, fetchConsultationByVisitId, fetchAllConsultations } from "../../api/visithistoryapi/services";
import { getPregnancyByPatientId } from "../../currentpregnancy/service";
import type { ConsultationFormStore } from "./consultation-form-store";

export class ConsultationDataLoader {
  private store: ConsultationFormStore;

  constructor(store: ConsultationFormStore) {
    this.store = store;
  }

  async fetchVisitNumber(patientId: string) {
    runInAction(() => { this.store.visitNumberLoadState = DataState.loading(); });
    const result = await fetchVisitNumber(patientId);
    if (result.isError()) {
      this.handleError(result.error, "Error fetching visit number", (err) => this.store.visitNumberLoadState = DataState.error(err));
      return;
    }
    runInAction(() => {
      this.store.visitForm.visitNumber.set(result.data!);
      this.store.visitForm.visitNumber.validate();
      this.store.visitNumberLoadState = DataState.data(undefined);
    });
    const currentVisitNumber = parseInt(result.data!);
    if (currentVisitNumber > 1 && this.store.currentPatientId) {
      this.loadPreviousVisitData(this.store.currentPatientId, currentVisitNumber);
    }
  }

  async loadConsultationByVisitId(patientId: string, visitId: number) {
    runInAction(() => { this.store.loadState = DataState.loading(); });
    const result = await fetchConsultationByVisitId(patientId, visitId);
    if (result.isError()) {
      this.handleError(result.error, "Error loading consultation", (err) => this.store.loadState = DataState.error(err));
      return;
    }
    const data = result.data!;
    runInAction(() => {
      const idx = this.store.allConsultations.findIndex(c => c.visitId === data.visitId);
      if (idx !== -1) this.store.allConsultations[idx] = data;
      else this.store.allConsultations.push(data);
      if (data.visitHistoryId) this.store.editingConsultationId = String(data.visitHistoryId);
      this.store.formActions.populateForm(data);
      this.store.loadState = DataState.data(undefined);
    });
    this.store.fallbackApptId = data.appointmentId && data.appointmentId !== 0 ? String(data.appointmentId) : null;
    if (this.store.fallbackApptId) await this.store.visitApptStore.onVisitDetailsLoaded(this.store.fallbackApptId);
    if (data.visitId > 1) this.loadPreviousVisitData(patientId, data.visitId);
  }

  async loadConsultations(patientId: string, visitType: string = "Anc,Pnc,Others") {
    this.store.currentPatientId = patientId;
    runInAction(() => { this.store.loadState = DataState.loading(); });
    const result = await fetchAllConsultations(patientId, visitType);
    if (result.isError()) {
      this.handleError(result.error, "Error loading consultations", (err) => this.store.loadState = DataState.error(err));
      return;
    }
    runInAction(() => {
      this.store.allConsultations = result.data!;
      this.store.loadState = DataState.data(undefined);
    });
    await this.loadPregnancyData(patientId);
  }

  async loadPregnancyData(patientId: string) {
    runInAction(() => { this.store.pregnancyLoadState = DataState.loading(); });
    const result = await getPregnancyByPatientId(patientId);
    if (result.isError()) {
      runInAction(() => { this.store.pregnancyLoadState = DataState.error(toAppError(result.error)); this.store.pregnancyData = null; });
      return;
    }
    runInAction(() => {
      if (result.data) {
        this.store.pregnancyData = {
            lmpDate: result.data.lmpDate || null,
            eddDate: result.data.eddDate || null,
            scanEDD: result.data.scanEDD || null,
            endDate: result.data.endDate || null,
            outCome: result.data.outCome || null,
        };
        this.store.pregnancyLoadState = DataState.data(undefined);
        if (this.store.isAddMode) this.store.statusHelper.autoSetCategory(result.data);
      } else {
        this.store.pregnancyData = null;
        this.store.pregnancyLoadState = DataState.data(undefined);
      }
    });
  }

  async loadPreviousVisitData(patientId: string, currentVisitId: number) {
    const prevId = currentVisitId - 1;
    if (prevId < 1) {
      runInAction(() => { this.store.previousVisitData = null; this.store.previousVisitLoadState = DataState.init(); });
      return;
    }
    runInAction(() => { this.store.previousVisitLoadState = DataState.loading(); });
    const result = await fetchConsultationByVisitId(patientId, prevId);
    if (result.isError()) {
      runInAction(() => { this.store.previousVisitLoadState = DataState.error(toAppError(result.error)); });
      return;
    }
    runInAction(() => {
      this.store.previousVisitData = result.data!;
      this.store.previousVisitLoadState = DataState.data(result.data!);
    });
  }

  private handleError(error: any, message: string, stateSetter: (err: any) => void) {
    const appError = toAppError(error);
    runInAction(() => stateSetter(appError));
    logger.error(message, appError);
    errorToast(appError.message, { description: appError.description });
  }
}
