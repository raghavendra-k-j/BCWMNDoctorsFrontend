import { logger } from "@/core/utils/logger";
import { toast } from "sonner";
import { DataState } from "@/ui/utils/data-state";
import {
  makeObservable,
  observable,
  computed,
  runInAction,
  action,
  reaction
} from "mobx";
import { AppError } from "@/core/error/app-error";
import { getMedicalHistory, updateMedicalHistory } from "./services";
import { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { medicalHistoryNamespace } from "@/i18n/namespaces";
import type { TFunction } from "i18next";
import { createContext, useContext } from "react";
import {
  validateRiskCheckbox,
  buildPastHistoryValidator,
  buildPersonalHistoryValidator,
  buildFamilyHistoryValidator,
  buildPresentMedicationValidator,
  buildAllergiesValidator,
  buildSurgicalHistoryValidator
} from "@/domain/validation/medicalhistory-validation";

//region Context and Hook
export const MedicalHistoryContext = createContext<MedicalHistoryStore | null>(
  null
);
export const useMedicalHistoryStore = () => {
  const context = useContext(MedicalHistoryContext);
  if (!context) {
    throw new Error(
      "useMedicalHistoryStore must be used within a MedicalHistoryContext.Provider"
    );
  }
  return context;
};

//region Types
export interface MedicalHistoryStoreProps {
  t: TFunction;
}

export class MedicalHistoryStore {
  t: TFunction;

  // Patient identification
  private patientId: number | null = null;

  // Form Controller
  form = new FieldsController();

  // Medical History Fields
  pastHistory!: FieldState<string>;
  personalHistory!: FieldState<string>;
  familyHistory!: FieldState<string>;
  presentMedication!: FieldState<string>;
  allergies!: FieldState<string>;
  surgicalHistory!: FieldState<string>;

  // Risk Flags (Observable properties)
  pastHistoryHasRisk = false;
  personalHistoryHasRisk = false;
  familyHistoryHasRisk = false;

  // Error states for inline validation
  pastHistoryRiskError: string = "";
  personalHistoryRiskError: string = "";
  familyHistoryRiskError: string = "";

  // States
  loadState: DataState<void> = DataState.init();
  submitState: DataState<void> = DataState.init();

  constructor({ t }: MedicalHistoryStoreProps) {
    this.t = t;

    makeObservable(this, {
      pastHistoryHasRisk: observable,
      personalHistoryHasRisk: observable,
      familyHistoryHasRisk: observable,
      pastHistoryRiskError: observable,
      personalHistoryRiskError: observable,
      familyHistoryRiskError: observable,
      loadState: observable.ref,
      submitState: observable.ref,
      hasUnsavedChanges: computed,
      setPastHistoryHasRisk: action,
      setPersonalHistoryHasRisk: action,
      setFamilyHistoryHasRisk: action,
      clearPastHistoryRiskError: action,
      clearPersonalHistoryRiskError: action,
      clearFamilyHistoryRiskError: action
    });

    // Initialize form fields with validators
    this.pastHistory = this.form.field<string>("pastHistory", "", {
      validator: buildPastHistoryValidator({
        label: this.t("field_past_history_label", {
          ns: medicalHistoryNamespace
        }),
        required: () => false
      })
    });

    this.personalHistory = this.form.field<string>("personalHistory", "", {
      validator: buildPersonalHistoryValidator({
        label: this.t("field_personal_history_label", {
          ns: medicalHistoryNamespace
        }),
        required: () => false
      })
    });

    this.familyHistory = this.form.field<string>("familyHistory", "", {
      validator: buildFamilyHistoryValidator({
        label: this.t("field_family_history_label", {
          ns: medicalHistoryNamespace
        }),
        required: () => false
      })
    });

    this.presentMedication = this.form.field<string>("presentMedication", "", {
      validator: buildPresentMedicationValidator({
        label: this.t("field_present_medication_label", {
          ns: medicalHistoryNamespace
        }),
        required: () => false
      })
    });

    this.allergies = this.form.field<string>("allergies", "", {
      validator: buildAllergiesValidator({
        label: this.t("field_allergies_label", { ns: medicalHistoryNamespace }),
        required: () => false
      })
    });

    this.surgicalHistory = this.form.field<string>("surgicalHistory", "", {
      validator: buildSurgicalHistoryValidator({
        label: this.t("field_surgical_history_label", {
          ns: medicalHistoryNamespace
        }),
        required: () => false
      })
    });

    // Auto-clear errors when user starts typing
    this.setupErrorClearingReactions();
  }

  /**
   * Setup reactions to auto-clear errors when fields get values
   * Also auto-uncheck risk flags when fields become empty
   */
  private setupErrorClearingReactions() {
    // Monitor past history field
    reaction(
      () => this.pastHistory.value,
      (value) => {
        const trimmedValue = value.trim();

        // Clear error when user types
        if (trimmedValue && this.pastHistoryRiskError) {
          this.clearPastHistoryRiskError();
        }

        // Uncheck risk flag when field becomes empty
        if (!trimmedValue && this.pastHistoryHasRisk) {
          this.pastHistoryHasRisk = false;
          this.clearPastHistoryRiskError();
        }
      }
    );

    // Monitor personal history field
    reaction(
      () => this.personalHistory.value,
      (value) => {
        const trimmedValue = value.trim();

        // Clear error when user types
        if (trimmedValue && this.personalHistoryRiskError) {
          this.clearPersonalHistoryRiskError();
        }

        // Uncheck risk flag when field becomes empty
        if (!trimmedValue && this.personalHistoryHasRisk) {
          this.personalHistoryHasRisk = false;
          this.clearPersonalHistoryRiskError();
        }
      }
    );

    // Monitor family history field
    reaction(
      () => this.familyHistory.value,
      (value) => {
        const trimmedValue = value.trim();

        // Clear error when user types
        if (trimmedValue && this.familyHistoryRiskError) {
          this.clearFamilyHistoryRiskError();
        }

        // Uncheck risk flag when field becomes empty
        if (!trimmedValue && this.familyHistoryHasRisk) {
          this.familyHistoryHasRisk = false;
          this.clearFamilyHistoryRiskError();
        }
      }
    );
  }

  get hasUnsavedChanges(): boolean {
    if (this.submitState.isSuccess) {
      return false;
    }
    return this.form.hasChanges;
  }

  private captureInitialValues() {
    this.form.captureInitialState();
  }

  resetInitialValues() {
    this.captureInitialValues();
  }

  /**
   * Clear error methods
   */
  clearPastHistoryRiskError() {
    this.pastHistoryRiskError = "";
  }

  clearPersonalHistoryRiskError() {
    this.personalHistoryRiskError = "";
  }

  clearFamilyHistoryRiskError() {
    this.familyHistoryRiskError = "";
  }

  /**
   * Validate and set Past History risk flag
   */
  setPastHistoryHasRisk(checked: boolean) {
    if (checked) {
      const fieldLabel = this.t("field_past_history_label", {
        ns: medicalHistoryNamespace
      });
      const validation = validateRiskCheckbox(
        this.pastHistory.value,
        fieldLabel
      );

      if (!validation.isValid) {
        this.pastHistoryRiskError = validation.error;
        return;
      }

      this.pastHistoryRiskError = "";
    } else {
      this.pastHistoryRiskError = "";
    }

    this.pastHistoryHasRisk = checked;
  }

  /**
   * Validate and set Personal History risk flag
   */
  setPersonalHistoryHasRisk(checked: boolean) {
    if (checked) {
      const fieldLabel = this.t("field_personal_history_label", {
        ns: medicalHistoryNamespace
      });
      const validation = validateRiskCheckbox(
        this.personalHistory.value,
        fieldLabel
      );

      if (!validation.isValid) {
        this.personalHistoryRiskError = validation.error;
        return;
      }

      this.personalHistoryRiskError = "";
    } else {
      this.personalHistoryRiskError = "";
    }

    this.personalHistoryHasRisk = checked;
  }

  /**
   * Validate and set Family History risk flag
   */
  setFamilyHistoryHasRisk(checked: boolean) {
    if (checked) {
      const fieldLabel = this.t("field_family_history_label", {
        ns: medicalHistoryNamespace
      });
      const validation = validateRiskCheckbox(
        this.familyHistory.value,
        fieldLabel
      );

      if (!validation.isValid) {
        this.familyHistoryRiskError = validation.error;
        return;
      }

      this.familyHistoryRiskError = "";
    } else {
      this.familyHistoryRiskError = "";
    }

    this.familyHistoryHasRisk = checked;
  }

  /**
   * Load medical history data from API
   */
  async medicalLoadProfile(patientId: number) {
    this.patientId = patientId;

    logger.info("=== 🚀 Starting medicalLoadProfile ===");
    logger.info("Patient ID:", patientId);

    runInAction(() => {
      this.loadState = DataState.loading();
    });

    try {
      logger.info("📡 Calling getMedicalHistory API for patient:", patientId);
      const result = await getMedicalHistory(patientId);

      if (result.isError()) {
        logger.error("❌ Error loading medical history:", result.error);
        runInAction(() => {
          this.loadState = DataState.error(result.error);
        });
        toast.error(
          this.t("load_error_message", { ns: medicalHistoryNamespace })
        );
        return;
      }

      const medicalHistory = result.data;

      if (!medicalHistory) {
        logger.error("❌ Medical history data is undefined");
        runInAction(() => {
          this.loadState = DataState.error(
            new AppError({
              message: this.t("load_error_not_found_message", {
                ns: medicalHistoryNamespace
              }),
              description: this.t("load_error_not_found_description", {
                ns: medicalHistoryNamespace
              }),
              code: "MEDICAL_HISTORY_NOT_FOUND"
            })
          );
        });
        toast.error(
          this.t("load_error_message", { ns: medicalHistoryNamespace })
        );
        return;
      }

      logger.info("✅ Medical history loaded successfully:", medicalHistory);

      runInAction(() => {
        // Populate form fields
        this.pastHistory.value = medicalHistory.pastHistory || "";
        this.personalHistory.value = medicalHistory.personalHistory || "";
        this.familyHistory.value = medicalHistory.familyHistory || "";
        this.presentMedication.value = medicalHistory.presentMedication || "";
        this.allergies.value = medicalHistory.allergies || "";
        this.surgicalHistory.value = medicalHistory.surgicalHistory || "";

        // Populate risk flags
        this.pastHistoryHasRisk = medicalHistory.pastHistoryHasRisk ?? false;
        this.personalHistoryHasRisk =
          medicalHistory.personalHistoryHasRisk ?? false;
        this.familyHistoryHasRisk =
          medicalHistory.familyHistoryHasRisk ?? false;

        // Clear any existing errors
        this.pastHistoryRiskError = "";
        this.personalHistoryRiskError = "";
        this.familyHistoryRiskError = "";

        this.loadState = DataState.data(undefined);

        // Capture initial values for change tracking
        this.captureInitialValues();
      });

      logger.info("=== ✅ medicalLoadProfile completed successfully ===");
    } catch (error) {
      logger.error("❌ Unexpected error loading medical history:", error);
      runInAction(() => {
        this.loadState = DataState.init();
      });
      toast.error(
        this.t("load_error_unexpected", { ns: medicalHistoryNamespace })
      );
    }
  }

  /**
   * Submit form to update medical history
   */
  async submitForm() {
    if (this.patientId === null) {
      logger.error("❌ Patient ID is not set. Cannot submit form.");
      toast.error(
        this.t("submit_error_missing_patient_id", {
          ns: medicalHistoryNamespace
        })
      );
      return;
    }

    // Validate form before submitting
    if (!this.form.validateForm()) {
      toast.error("Please fix validation errors before submitting");
      return;
    }

    runInAction(() => {
      this.submitState = DataState.loading();
    });

    try {
      const updateReq = {
        pastHistory: this.pastHistory.value || null,
        personalHistory: this.personalHistory.value || null,
        familyHistory: this.familyHistory.value || null,
        presentMedication: this.presentMedication.value || null,
        allergies: this.allergies.value || null,
        surgicalHistory: this.surgicalHistory.value || null,
        pastHistoryHasRisk: this.pastHistoryHasRisk,
        personalHistoryHasRisk: this.personalHistoryHasRisk,
        familyHistoryHasRisk: this.familyHistoryHasRisk
      };

      logger.info("💾 Submitting medical history for patient:", this.patientId);
      logger.info("Update request:", JSON.stringify(updateReq, null, 2));

      const updateResult = await updateMedicalHistory(
        this.patientId,
        updateReq
      );

      if (updateResult.isError()) {
        logger.error("❌ Medical history update failed:", updateResult.error);
        runInAction(() => {
          this.submitState = DataState.error(updateResult.error);
        });
        toast.error(
          this.t("submit_error_message", { ns: medicalHistoryNamespace })
        );
        return;
      }

      const updatedMedicalHistory = updateResult.data;

      if (!updatedMedicalHistory) {
        logger.error("❌ Medical history update returned no data");
        runInAction(() => {
          this.submitState = DataState.error(
            new AppError({
              message: this.t("submit_error_failed_message", {
                ns: medicalHistoryNamespace
              }),
              description: this.t("submit_error_failed_description", {
                ns: medicalHistoryNamespace
              }),
              code: "MEDICAL_HISTORY_UPDATE_FAILED"
            })
          );
        });
        toast.error(
          this.t("submit_error_message", { ns: medicalHistoryNamespace })
        );
        return;
      }

      logger.info(
        "✅ Medical history updated successfully:",
        updatedMedicalHistory
      );

      runInAction(() => {
        // Update form with response data
        this.pastHistory.value = updatedMedicalHistory.pastHistory || "";
        this.personalHistory.value =
          updatedMedicalHistory.personalHistory || "";
        this.familyHistory.value = updatedMedicalHistory.familyHistory || "";
        this.presentMedication.value =
          updatedMedicalHistory.presentMedication || "";
        this.allergies.value = updatedMedicalHistory.allergies || "";
        this.surgicalHistory.value =
          updatedMedicalHistory.surgicalHistory || "";

        this.pastHistoryHasRisk =
          updatedMedicalHistory.pastHistoryHasRisk ?? false;
        this.personalHistoryHasRisk =
          updatedMedicalHistory.personalHistoryHasRisk ?? false;
        this.familyHistoryHasRisk =
          updatedMedicalHistory.familyHistoryHasRisk ?? false;

        // Clear any errors after successful save
        this.pastHistoryRiskError = "";
        this.personalHistoryRiskError = "";
        this.familyHistoryRiskError = "";

        this.submitState = DataState.data(undefined);
        this.resetInitialValues();
      });

      toast.success(
        this.t("submit_success_message", { ns: medicalHistoryNamespace })
      );
      logger.info("=== ✅ Medical history saved successfully ===");
    } catch (error) {
      logger.error("❌ Error saving medical history:", error);
      runInAction(() => {
        this.submitState = DataState.init();
      });
      toast.error(
        this.t("submit_error_message", { ns: medicalHistoryNamespace })
      );
    }
  }
}
