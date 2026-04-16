import { DataState } from "@/ui/utils/data-state";
import { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { makeAutoObservable, runInAction } from "mobx";
import { errorToast, successToast, validationErrorToast } from "@/ui/components/toast";
import { logger } from "@/core/utils/logger";
import type { TFunction } from "i18next";
import { obstetricHistoryNamespace } from "@/i18n/namespaces";
import {
  getObstetricHistory,
  createObstetricHistory,
  updateObstetricHistory,
  getConditions,
} from "../api/services/services";
import { toAppError } from "@/core/error/app-error-factory";
import { type ConditionResponse } from "../api/model/model";

import { ObsSummaryStore } from "../obs-summary/store";
import { ObstetricHistoryFormStore } from "./form-store";
import type { ObstetricHistoryRow } from "./types";
import { mapApiItemToRow } from "./converters";

export interface ObstetricHistoryStoreProps {
  t: TFunction;
}

export type { ObstetricHistoryRow };

export class ObstetricHistoryStore {
  t: TFunction;
  form = new FieldsController(); // Keep this for now if summary store depends on it? No, summary store has its own.

  obsSummaryStore: ObsSummaryStore;
  formStore: ObstetricHistoryFormStore;

  // Main form fields
  ObstetricHistory: ObstetricHistoryRow[] = [];

  // Conditions list for complications search
  conditions: ConditionResponse[] = [];

  // modal editing index (null = create mode)
  modalEditingIndex: number | null = null;

  // Data states
  loadState: DataState<void> = DataState.init();
  submitState: DataState<void> = DataState.init();

  get modalSaveState() {
    return this.formStore.modalSaveState;
  }

  get modalIsEditing() {
    return this.modalEditingIndex !== null;
  }

  public patientId: string | null = null;
  private initialExistingValues: any[] | null = null;

  constructor({ t }: ObstetricHistoryStoreProps) {
    this.t = t;
    this.obsSummaryStore = new ObsSummaryStore({ t });
    this.formStore = new ObstetricHistoryFormStore(t);

    makeAutoObservable(this, {
      loadState: true,
      submitState: true,
      form: false,
      obsSummaryStore: false,
      formStore: false, // Don't observe the store itself
    });

    this.initFields();
    // Pre-fetch conditions
    this.loadConditions();
  }

  async loadConditions() {
    try {
      const result = await getConditions("ANC", "Complication");
      if (result.isData()) {
        runInAction(() => {
          this.conditions = result.data;
        });
      }
    } catch (error) {
      logger.error("Failed to load conditions", error);
    }
  }



  // Delegates for Form Store (Helpers for View)
  get modalFields() { return this.formStore.modalFields; }
  get fetusDetails() { return this.formStore.fetusDetails; }
  get selectedRisks() { return this.formStore.selectedRisks; }
  get riskFields() { return this.formStore.riskFields; }

  getRiskField(risk: string) { return this.formStore.getRiskField(risk); }
  addRisk(risk: string) { return this.formStore.addRisk(risk); }
  removeRisk(risk: string) { return this.formStore.removeRisk(risk); }
  initializeModalFields(pregNo: string) { return this.formStore.initializeModalFields(pregNo); }
  resetModalFields() {
    this.formStore.resetModalFields();
    this.modalEditingIndex = null;
  }

  get hasUnsavedModalChanges() { return this.formStore.hasUnsavedModalChanges; }

  private initFields() {
    // Initialization Logic if needed
  }

  showValidationErrors(controller: FieldsController) {
    const errors = controller.getErrors();
    const errorMessages = Object.values(errors).filter(Boolean) as string[];
    if (errorMessages.length > 0) {
      validationErrorToast(errorMessages);
    }
  }

  private formatPregnancyYearForDisplay(date: Date | null): string {
    if (!date) return "";
    return date.getFullYear().toString();
  }

  get hasUnsavedChanges(): boolean {
    if (this.obsSummaryStore.hasUnsavedChanges) return true;

    if (!this.initialExistingValues) {
      return false;
    }

    const existingChanged =
      JSON.stringify(this.getExistingObstetricValues()) !==
      JSON.stringify(this.initialExistingValues);

    return existingChanged;
  }

  openModalForEdit(index: number) {
    if (index < 0 || index >= this.ObstetricHistory.length) {
      this.modalEditingIndex = null;
      return;
    }
    const row = this.ObstetricHistory[index];
    this.formStore.loadFromRow(row);
    this.modalEditingIndex = index;
  }

  async saveModalData() {
    if (this.patientId === null) {
      errorToast(this.t("errors.missing_patient_id", { ns: obstetricHistoryNamespace }));
      throw new Error("Patient ID is missing");
    }

    const patientId = this.patientId;

    if (!this.formStore.hasAnyModalData()) {
      validationErrorToast([this.t("validation.at_least_one_field", { ns: obstetricHistoryNamespace })]);
      throw new Error("No data to save");
    }

    if (!this.formStore.validateModalFields(this.ObstetricHistory, this.modalEditingIndex)) {
      throw new Error("Validation failed");
    }

    runInAction(() => {
      this.formStore.modalSaveState = DataState.loading();
    });

    try {
      const historyPayload = this.formStore.getPayload();
      const updatedApiData = this.formStore.getUpdatedApiData(historyPayload);

      logger.info("Sending payload:", historyPayload);

      if (this.modalEditingIndex !== null) {
        logger.info("Updating obstetric history record ");

        const pregnancyNo = Number(this.formStore.modalFields.pregnancyNo?.value);

        if (!pregnancyNo) {
          throw new Error("Pregnancy number is required for update");
        }

        const result = await updateObstetricHistory(
          patientId,
          pregnancyNo,
          historyPayload
        );

        if (result.isData()) {
          logger.info(" Obstetric history updated:", result.data);

          runInAction(() => {
            const idx = this.modalEditingIndex!;
            const row = this.ObstetricHistory[idx];

            row.pregnancyNo.value = this.formStore.modalFields.pregnancyNo?.value ?? row.pregnancyNo.value;
            row.pregnancyYear.value = this.formatPregnancyYearForDisplay(this.formStore.modalFields.yearField?.value ?? null);
            row.pregnancyOutcome.value = historyPayload.pregnancyOutcome;
            row.gestationalAge.value = this.formStore.modalFields.gestationalAgeField?.value ?? "";
            row.modeOfDelivery.value = historyPayload.modeOfDelivery;
            row.babyGender.value = historyPayload.babyGender;
            row.babyWeight.value = historyPayload.babyWeight;
            row.risks.value = this.formStore.modalFields.risksField?.value ?? "";
            row.conceptionMethod.value = this.formStore.modalFields.conceptionMethodField?.value ?? "";
            row.remarks.value = this.formStore.modalFields.remarksField?.value ?? "";
            row.tearDetails.value = this.formStore.modalFields.tearDetailsField?.value ?? "";

            // Update originalApiData so re-opening edit modal works
            row.originalApiData = updatedApiData;

            this.formStore.modalSaveState = DataState.data(undefined);
            this.captureInitialValues();
          });

          this.resetModalFields();
          successToast(this.t("success.history_updated", { ns: obstetricHistoryNamespace }));
          return result.data;
        } else {
          logger.error(" Error:", result.error);
          throw result.error;
        }
      } else {
        logger.info("=== Creating obstetric history record ===");

        const result = await createObstetricHistory(patientId, historyPayload);

        if (result.isData()) {
          logger.info("Obstetric history created:", result.data);

          runInAction(() => {
            this.ObstetricHistory.push({
              pregnancyNo: new FieldState(this.formStore.modalFields.pregnancyNo?.value ?? ""),
              pregnancyYear: new FieldState(this.formatPregnancyYearForDisplay(this.formStore.modalFields.yearField?.value ?? null)),
              pregnancyOutcome: new FieldState(historyPayload.pregnancyOutcome),
              gestationalAge: new FieldState(this.formStore.modalFields.gestationalAgeField?.value ?? ""),
              modeOfDelivery: new FieldState(historyPayload.modeOfDelivery),
              babyGender: new FieldState(historyPayload.babyGender),
              babyWeight: new FieldState(historyPayload.babyWeight),
              risks: new FieldState(this.formStore.modalFields.risksField?.value ?? ""),
              conceptionMethod: new FieldState(this.formStore.modalFields.conceptionMethodField?.value ?? ""),
              remarks: new FieldState(this.formStore.modalFields.remarksField?.value ?? ""),
              tearDetails: new FieldState(this.formStore.modalFields.tearDetailsField?.value ?? ""),
              originalApiData: updatedApiData,
            });

            this.formStore.modalSaveState = DataState.data(undefined);
            this.captureInitialValues();
          });

          this.resetModalFields();
          successToast(this.t("success.history_added", { ns: obstetricHistoryNamespace }));
          return result.data;
        } else {
          logger.error(" Error:", result.error);
          throw result.error;
        }
      }
    } catch (error) {
      logger.error("Failed:", error);
      const appError = toAppError(error);
      runInAction(() => {
        this.formStore.modalSaveState = DataState.error(appError);
      });
      errorToast(appError.message, {
        description: appError.description,
      });
      throw error;
    }
  }

  private getExistingObstetricValues() {
    return this.ObstetricHistory.map(row => ({
      pregnancyNo: row.pregnancyNo.value,
      pregnancyYear: row.pregnancyYear.value,
      pregnancyOutcome: row.pregnancyOutcome.value,
      gestationalAge: row.gestationalAge.value,
      modeOfDelivery: row.modeOfDelivery.value,
      babyGender: row.babyGender.value,
      babyWeight: row.babyWeight.value,
      risks: row.risks.value,
      conceptionMethod: row.conceptionMethod.value,
      remarks: row.remarks.value,
      tearDetails: row.tearDetails.value,
    }));
  }

  private captureInitialValues() {
    this.initialExistingValues = JSON.parse(JSON.stringify(this.getExistingObstetricValues()));
  }

  async loadObstetricHistory(patientId: string) {
    this.patientId = patientId;
    logger.info("  Loading obstetric history");

    // Load summary
    this.obsSummaryStore.loadSummary(patientId);

    runInAction(() => {
      this.loadState = DataState.loading();
    });

    try {
      const historyResult = await getObstetricHistory(patientId);
      if (historyResult.isData()) {
        const historyItems = historyResult.data || [];
        runInAction(() => {
          if (historyItems.length > 0) {
            this.ObstetricHistory = historyItems.map(mapApiItemToRow);
          } else {
            this.ObstetricHistory = [];
          }

          this.loadState = DataState.data(undefined);
          this.captureInitialValues();
        });
      } else {
        logger.info("No history found, using empty array");
        runInAction(() => {
          this.ObstetricHistory = [];
          this.loadState = DataState.data(undefined);
          this.captureInitialValues();
        });
      }
    } catch (err: any) {
      logger.error(" Unexpected error loading obstetric history:", err);
      const appError = toAppError(err);
      runInAction(() => {
        this.loadState = DataState.error(appError);
      });
      errorToast(appError.message, {
        description: appError.description,
      });
    }
  }

  async submitForm(): Promise<boolean> {
    return this.obsSummaryStore.submitSummary();
  }

  deleteObstetricHistoryRow(index: number) {
    if (index < 0 || index >= this.ObstetricHistory.length) {
      errorToast(this.t("errors.invalid_index", { ns: obstetricHistoryNamespace }));
      return;
    }

    runInAction(() => {
      this.ObstetricHistory.splice(index, 1);
      this.captureInitialValues();
    });

    successToast(this.t("success.history_deleted", { ns: obstetricHistoryNamespace }));
  }

  revertToInitialValues() {
    this.obsSummaryStore.revertToInitialValues();

    runInAction(() => {
      if (this.initialExistingValues) {
        this.ObstetricHistory = this.initialExistingValues.map((item: any) => ({
          pregnancyNo: new FieldState(item.pregnancyNo ?? ""),
          pregnancyYear: new FieldState(item.pregnancyYear ?? ""),
          pregnancyOutcome: new FieldState(item.pregnancyOutcome ?? ""),
          gestationalAge: new FieldState(item.gestationalAge ?? ""),
          modeOfDelivery: new FieldState(item.modeOfDelivery ?? ""),
          babyGender: new FieldState(item.babyGender ?? ""),
          babyWeight: new FieldState(item.babyWeight ?? ""),
          risks: new FieldState(item.risks ?? ""),
          conceptionMethod: new FieldState(item.conceptionMethod ?? ""),
          remarks: new FieldState(item.remarks ?? ""),
          tearDetails: new FieldState(item.tearDetails ?? ""),
          originalApiData: item.originalApiData, // Preserve original API data
        }));
      } else {
        this.ObstetricHistory = [];
      }

      this.submitState = DataState.init();
      this.captureInitialValues();
    });
  }
}