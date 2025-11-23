// import { logger } from "@/core/utils/logger";
// import { toast } from "sonner";
// import { DataState } from "@/ui/utils/data-state";
// import {
//   makeObservable,
//   observable,
//   computed,
//   runInAction,
//   action,
//   reaction
// } from "mobx";
// import { AppError } from "@/core/error/app-error";
// import { getMedicalHistory, createMedicalHistory, updateMedicalHistory } from "@/domain/usermgmt/services/medicalhistory-services";
// import { FieldState } from "@/ui/forms/field-state";
// import { FieldsController } from "@/ui/forms/fields-controller";
// import { medicalHistoryNamespace } from "@/i18n/namespaces";
// import type { TFunction } from "i18next";
// import { createContext, useContext } from "react";
// import {
//   validateRiskCheckbox,
//   buildPastHistoryValidator,
//   buildPersonalHistoryValidator,
//   buildFamilyHistoryValidator,
//   buildPresentMedicationValidator,
//   buildAllergiesValidator,
//   buildSurgicalHistoryValidator
// } from "@/domain/validation/medicalhistory-validation";


// //region Context and Hook
// export const MedicalHistoryContext = createContext<MedicalHistoryStore | null>(
//   null
// );
// export const useMedicalHistoryStore = () => {
//   const context = useContext(MedicalHistoryContext);
//   if (!context) {
//     throw new Error(
//       "useMedicalHistoryStore must be used within a MedicalHistoryContext.Provider"
//     );
//   }
//   return context;
// };

// //region Types
// export interface MedicalHistoryStoreProps {
//   t: TFunction;
// }

// export class MedicalHistoryStore {
//   t: TFunction;
//   private patientId: number | null = null;
//   form = new FieldsController();

//   // Medical History Fields
//   pastHistory!: FieldState<string>;
//   personalHistory!: FieldState<string>;
//   familyHistory!: FieldState<string>;
//   presentMedication!: FieldState<string>;
//   allergies!: FieldState<string>;
//   surgicalHistory!: FieldState<string>;

//   // Risk Flags
//   pastHistoryHasRisk = false;
//   personalHistoryHasRisk = false;
//   familyHistoryHasRisk = false;

//   // Error states
//   pastHistoryRiskError: string = "";
//   personalHistoryRiskError: string = "";
//   familyHistoryRiskError: string = "";

//   // States
//   loadState: DataState<void> = DataState.init();
//   submitState: DataState<void> = DataState.init();

//   // UI state for one-time entry + edit flow
//   isEditing = false;
//   hasData = false;

//   constructor({ t }: MedicalHistoryStoreProps) {
//     this.t = t;

//     makeObservable(this, {
//       pastHistoryHasRisk: observable,
//       personalHistoryHasRisk: observable,
//       familyHistoryHasRisk: observable,
//       pastHistoryRiskError: observable,
//       personalHistoryRiskError: observable,
//       familyHistoryRiskError: observable,
//       loadState: observable.ref,
//       submitState: observable.ref,
//       isEditing: observable,
//       hasData: observable,
//       hasUnsavedChanges: computed,
//       isFormEmpty: computed,
//       setPastHistoryHasRisk: action,
//       setPersonalHistoryHasRisk: action,
//       setFamilyHistoryHasRisk: action,
//       clearPastHistoryRiskError: action,
//       clearPersonalHistoryRiskError: action,
//       clearFamilyHistoryRiskError: action,
//       setEditing: action,
//       medicalLoadProfile: action,
//       submitForm: action,
//       cancelEditing: action,
//     });

//     // Initialize form fields with validators
//     this.pastHistory = this.form.field<string>("pastHistory", "", {
//       validator: buildPastHistoryValidator({
//         label: this.t("field_past_history_label", {
//           ns: medicalHistoryNamespace
//         }),
//         required: () => false
//       })
//     });

//     this.personalHistory = this.form.field<string>("personalHistory", "", {
//       validator: buildPersonalHistoryValidator({
//         label: this.t("field_personal_history_label", {
//           ns: medicalHistoryNamespace
//         }),
//         required: () => false
//       })
//     });

//     this.familyHistory = this.form.field<string>("familyHistory", "", {
//       validator: buildFamilyHistoryValidator({
//         label: this.t("field_family_history_label", {
//           ns: medicalHistoryNamespace
//         }),
//         required: () => false
//       })
//     });

//     this.presentMedication = this.form.field<string>("presentMedication", "", {
//       validator: buildPresentMedicationValidator({
//         label: this.t("field_present_medication_label", {
//           ns: medicalHistoryNamespace
//         }),
//         required: () => false
//       })
//     });

//     this.allergies = this.form.field<string>("allergies", "", {
//       validator: buildAllergiesValidator({
//         label: this.t("field_allergies_label", { ns: medicalHistoryNamespace }),
//         required: () => false
//       })
//     });

//     this.surgicalHistory = this.form.field<string>("surgicalHistory", "", {
//       validator: buildSurgicalHistoryValidator({
//         label: this.t("field_surgical_history_label", {
//           ns: medicalHistoryNamespace
//         }),
//         required: () => false
//       })
//     });

//     // Auto-clear errors when user starts typing
//     this.setupErrorClearingReactions();
//   }

//   setEditing(value: boolean) {
//     this.isEditing = value;
//     // Don't reset here - let cancelEditing handle it explicitly
//   }

//   /**
//    * Check if all form fields are empty
//    */
//   get isFormEmpty(): boolean {
//     return (
//       !this.pastHistory.value.trim() &&
//       !this.personalHistory.value.trim() &&
//       !this.familyHistory.value.trim() &&
//       !this.presentMedication.value.trim() &&
//       !this.allergies.value.trim() &&
//       !this.surgicalHistory.value.trim()
//     );
//   }

//   /**
//    * Cancel editing - reverts all changes without showing toast
//    */
//   cancelEditing() {
//     logger.info("🚫 Canceling edit mode - reverting changes");
    
//     runInAction(() => {
//       // Reset form to initial values
//       this.form.reset();
      
//       // Clear any error states
//       this.pastHistoryRiskError = "";
//       this.personalHistoryRiskError = "";
//       this.familyHistoryRiskError = "";
      
//       // Exit edit mode
//       this.isEditing = false;
      
//       // Reset submit state
//       this.submitState = DataState.init();
//     });
    
//     // No toast message on cancel
//     logger.info("✅ Edit mode canceled successfully");
//   }

//   /**
//    * Setup reactions to auto-clear errors when fields get values
//    * Also auto-uncheck risk flags when fields become empty
//    */
//   private setupErrorClearingReactions() {
//     // Monitor past history field
//     reaction(
//       () => this.pastHistory.value,
//       (value) => {
//         const trimmedValue = value.trim();

//         // Clear error when user types
//         if (trimmedValue && this.pastHistoryRiskError) {
//           this.clearPastHistoryRiskError();
//         }

//         // Uncheck risk flag when field becomes empty
//         if (!trimmedValue && this.pastHistoryHasRisk) {
//           this.pastHistoryHasRisk = false;
//           this.clearPastHistoryRiskError();
//         }
//       }
//     );

//     // Monitor personal history field
//     reaction(
//       () => this.personalHistory.value,
//       (value) => {
//         const trimmedValue = value.trim();

//         // Clear error when user types
//         if (trimmedValue && this.personalHistoryRiskError) {
//           this.clearPersonalHistoryRiskError();
//         }

//         // Uncheck risk flag when field becomes empty
//         if (!trimmedValue && this.personalHistoryHasRisk) {
//           this.personalHistoryHasRisk = false;
//           this.clearPersonalHistoryRiskError();
//         }
//       }
//     );

//     // Monitor family history field
//     reaction(
//       () => this.familyHistory.value,
//       (value) => {
//         const trimmedValue = value.trim();

//         // Clear error when user types
//         if (trimmedValue && this.familyHistoryRiskError) {
//           this.clearFamilyHistoryRiskError();
//         }

//         // Uncheck risk flag when field becomes empty
//         if (!trimmedValue && this.familyHistoryHasRisk) {
//           this.familyHistoryHasRisk = false;
//           this.clearFamilyHistoryRiskError();
//         }
//       }
//     );
//   }

//   get hasUnsavedChanges(): boolean {
//     if (this.submitState.isSuccess) {
//       return false;
//     }
//     return this.form.hasChanges;
//   }

//   private captureInitialValues() {
//     this.form.captureInitialState();
//   }

//   resetInitialValues() {
//     this.captureInitialValues();
//   }

//   /**
//    * Clear error methods
//    */
//   clearPastHistoryRiskError() {
//     this.pastHistoryRiskError = "";
//   }

//   clearPersonalHistoryRiskError() {
//     this.personalHistoryRiskError = "";
//   }

//   clearFamilyHistoryRiskError() {
//     this.familyHistoryRiskError = "";
//   }

//   /**
//    * Validate and set Past History risk flag
//    */
//   setPastHistoryHasRisk(checked: boolean) {
//     if (checked) {
//       const fieldLabel = this.t("field_past_history_label", {
//         ns: medicalHistoryNamespace
//       });
//       const validation = validateRiskCheckbox(
//         this.pastHistory.value,
//         fieldLabel
//       );

//       if (!validation.isValid) {
//         this.pastHistoryRiskError = validation.error;
//         return;
//       }

//       this.pastHistoryRiskError = "";
//     } else {
//       this.pastHistoryRiskError = "";
//     }

//     this.pastHistoryHasRisk = checked;
//   }

//   /**
//    * Validate and set Personal History risk flag
//    */
//   setPersonalHistoryHasRisk(checked: boolean) {
//     if (checked) {
//       const fieldLabel = this.t("field_personal_history_label", {
//         ns: medicalHistoryNamespace
//       });
//       const validation = validateRiskCheckbox(
//         this.personalHistory.value,
//         fieldLabel
//       );

//       if (!validation.isValid) {
//         this.personalHistoryRiskError = validation.error;
//         return;
//       }

//       this.personalHistoryRiskError = "";
//     } else {
//       this.personalHistoryRiskError = "";
//     }

//     this.personalHistoryHasRisk = checked;
//   }

//   /**
//    * Validate and set Family History risk flag
//    */
//   setFamilyHistoryHasRisk(checked: boolean) {
//     if (checked) {
//       const fieldLabel = this.t("field_family_history_label", {
//         ns: medicalHistoryNamespace
//       });
//       const validation = validateRiskCheckbox(
//         this.familyHistory.value,
//         fieldLabel
//       );

//       if (!validation.isValid) {
//         this.familyHistoryRiskError = validation.error;
//         return;
//       }

//       this.familyHistoryRiskError = "";
//     } else {
//       this.familyHistoryRiskError = "";
//     }

//     this.familyHistoryHasRisk = checked;
//   }

//   /**
//    * Load medical history data from API
//    */
//   async medicalLoadProfile(patientId: number) {
//     this.patientId = patientId;
//     logger.info("=== 🚀 Starting medicalLoadProfile ===");
//     logger.info("Patient ID:", patientId);

//     runInAction(() => {
//       this.loadState = DataState.loading();
//     });

//     try {
//       logger.info("📡 Calling getMedicalHistory API for patient:", patientId);
//       const result = await getMedicalHistory(patientId);

//       if (result.isError()) {
//         logger.error("❌ Error loading medical history:", result.error);
//         runInAction(() => {
//           this.loadState = DataState.error(result.error);
//         });
//         toast.error(this.t("load_error_message", { ns: medicalHistoryNamespace }));
//         return;
//       }

//       const medicalHistory = result.data;

//       runInAction(() => {
//         if (!medicalHistory) {
//           // No data exists yet - start in edit/create mode
//           this.hasData = false;
//           this.isEditing = true;
//           this.loadState = DataState.data(undefined);
//           logger.info("No medical history found - ready for initial entry");
//         } else {
//           // Data exists - show read-only view with Edit button
//           this.pastHistory.value = medicalHistory.pastHistory || "";
//           this.personalHistory.value = medicalHistory.personalHistory || "";
//           this.familyHistory.value = medicalHistory.familyHistory || "";
//           this.presentMedication.value = medicalHistory.presentMedication || "";
//           this.allergies.value = medicalHistory.allergies || "";
//           this.surgicalHistory.value = medicalHistory.surgicalHistory || "";

//           this.pastHistoryHasRisk = medicalHistory.pastHistoryHasRisk ?? false;
//           this.personalHistoryHasRisk = medicalHistory.personalHistoryHasRisk ?? false;
//           this.familyHistoryHasRisk = medicalHistory.familyHistoryHasRisk ?? false;

//           this.pastHistoryRiskError = "";
//           this.personalHistoryRiskError = "";
//           this.familyHistoryRiskError = "";

//           this.hasData = true;
//           this.isEditing = false;
//           this.loadState = DataState.data(undefined);
//           this.captureInitialValues();
//           logger.info("Medical history loaded - showing read-only view");
//         }
//       });

//       logger.info("=== ✅ medicalLoadProfile completed successfully ===");
//     } catch (error) {
//       logger.error("❌ Unexpected error loading medical history:", error);
//       runInAction(() => {
//         this.loadState = DataState.init();
//       });
//       toast.error(this.t("load_error_unexpected", { ns: medicalHistoryNamespace }));
//     }
//   }

//   /**
//    * Submit form to create or update medical history
//    * @param options.showSuccessToast - Whether to show success toast (default: true)
//    * @param options.exitEditMode - Whether to exit edit mode after successful save (default: false)
//    */
//   async submitForm(options?: { showSuccessToast?: boolean; exitEditMode?: boolean }): Promise<boolean> {
//     const showSuccessToast = options?.showSuccessToast ?? true;
//     const exitEditMode = options?.exitEditMode ?? false;
    
//     if (this.patientId === null) {
//       logger.error("❌ Patient ID is not set. Cannot submit form.");
//       toast.error(this.t("submit_error_missing_patient_id", { ns: medicalHistoryNamespace }));
//       return false;
//     }

//     // Check if form is completely empty
//     if (this.isFormEmpty) {
//       toast.error(this.t("submit_error_empty_form", { 
//         ns: medicalHistoryNamespace,
//         defaultValue: "Please fill in at least one field before saving"
//       }));
//       return false;
//     }

//     if (!this.form.validateForm()) {
//       toast.error("Please fix validation errors before submitting");
//       return false;
//     }

//     runInAction(() => {
//       this.submitState = DataState.loading();
//     });

//     try {
//       const updateReq = {
//         patientId: this.patientId,
//         pastHistory: this.pastHistory.value || null,
//         personalHistory: this.personalHistory.value || null,
//         familyHistory: this.familyHistory.value || null,
//         presentMedication: this.presentMedication.value || null,
//         allergies: this.allergies.value || null,
//         surgicalHistory: this.surgicalHistory.value || null,
//         pastHistoryHasRisk: this.pastHistoryHasRisk,
//         personalHistoryHasRisk: this.personalHistoryHasRisk,
//         familyHistoryHasRisk: this.familyHistoryHasRisk,
//       };

//       logger.info("💾 Submitting medical history for patient:", this.patientId);
      
//       // Use CREATE endpoint if no data exists, UPDATE if data already exists
//       let updateResult;
//       if (!this.hasData) {
//         logger.info("📝 Creating medical history (first entry)");
//         updateResult = await createMedicalHistory(updateReq);
//       } else {
//         logger.info("✏️ Updating medical history");
//         updateResult = await updateMedicalHistory(this.patientId, updateReq);
//       }

//       if (updateResult.isError()) {
//         logger.error("❌ Medical history save failed:", updateResult.error);
//         runInAction(() => {
//           this.submitState = DataState.error(updateResult.error);
//         });
//         toast.error(this.t("submit_error_message", { ns: medicalHistoryNamespace }));
//         return false;
//       }

//       const updatedData = updateResult.data;

//       // Guard against undefined data
//       if (!updatedData) {
//         logger.error("❌ No data returned from save operation");
//         runInAction(() => {
//           this.submitState = DataState.error(new AppError({
//             message: "No data returned from save operation",
//             description: null
//           }));
//         });
//         toast.error(this.t("submit_error_message", { ns: medicalHistoryNamespace }));
//         return false;
//       }

//       runInAction(() => {
//         // Update all fields with response
//         this.pastHistory.value = updatedData.pastHistory || "";
//         this.personalHistory.value = updatedData.personalHistory || "";
//         this.familyHistory.value = updatedData.familyHistory || "";
//         this.presentMedication.value = updatedData.presentMedication || "";
//         this.allergies.value = updatedData.allergies || "";
//         this.surgicalHistory.value = updatedData.surgicalHistory || "";

//         this.pastHistoryHasRisk = updatedData.pastHistoryHasRisk ?? false;
//         this.personalHistoryHasRisk = updatedData.personalHistoryHasRisk ?? false;
//         this.familyHistoryHasRisk = updatedData.familyHistoryHasRisk ?? false;

//         // Clear errors
//         this.pastHistoryRiskError = "";
//         this.personalHistoryRiskError = "";
//         this.familyHistoryRiskError = "";

//         // After first save, mark as having data
//         this.hasData = true;
//         this.submitState = DataState.data(undefined);
//         this.captureInitialValues();

//         // Exit edit mode if requested
//         if (exitEditMode) {
//           this.isEditing = false;
//         }
//       });

//       if (showSuccessToast) {
//         toast.success(this.t("submit_success_message", { ns: medicalHistoryNamespace }));
//       }
//       logger.info("=== ✅ Medical history saved successfully ===");
//       return true;
//     } catch (error) {
//       logger.error("❌ Error saving medical history:", error);
//       runInAction(() => {
//         this.submitState = DataState.init();
//       });
//       toast.error(this.t("submit_error_message", { ns: medicalHistoryNamespace }));
//       return false;
//     }
//   }
// }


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
import { getMedicalHistory, createMedicalHistory, updateMedicalHistory } from "@/domain/usermgmt/services/medicalhistory-services";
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
  private patientId: number | null = null;
  form = new FieldsController();

  // Medical History Fields
  pastHistory!: FieldState<string>;
  personalHistory!: FieldState<string>;
  familyHistory!: FieldState<string>;
  presentMedication!: FieldState<string>;
  allergies!: FieldState<string>;
  surgicalHistory!: FieldState<string>;

  // Risk Flags
  pastHistoryHasRisk = false;
  personalHistoryHasRisk = false;
  familyHistoryHasRisk = false;

  // Error states
  pastHistoryRiskError: string = "";
  personalHistoryRiskError: string = "";
  familyHistoryRiskError: string = "";

  // States
  loadState: DataState<void> = DataState.init();
  submitState: DataState<void> = DataState.init();

  // UI state for one-time entry + edit flow
  isEditing = false;
  hasData = false;

  // Store initial values for revert functionality
  private initialValues: {
    pastHistory: string;
    personalHistory: string;
    familyHistory: string;
    presentMedication: string;
    allergies: string;
    surgicalHistory: string;
    pastHistoryHasRisk: boolean;
    personalHistoryHasRisk: boolean;
    familyHistoryHasRisk: boolean;
  } | null = null;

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
      isEditing: observable,
      hasData: observable,
      hasUnsavedChanges: computed,
      isFormEmpty: computed,
      setPastHistoryHasRisk: action,
      setPersonalHistoryHasRisk: action,
      setFamilyHistoryHasRisk: action,
      clearPastHistoryRiskError: action,
      clearPersonalHistoryRiskError: action,
      clearFamilyHistoryRiskError: action,
      setEditing: action,
      medicalLoadProfile: action,
      submitForm: action,
      revertToInitialValues: action,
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

  setEditing(value: boolean) {
    this.isEditing = value;
  }

  /**
   * Check if all form fields are empty
   */
  get isFormEmpty(): boolean {
    return (
      !this.pastHistory.value.trim() &&
      !this.personalHistory.value.trim() &&
      !this.familyHistory.value.trim() &&
      !this.presentMedication.value.trim() &&
      !this.allergies.value.trim() &&
      !this.surgicalHistory.value.trim()
    );
  }

  /**
   * Capture current values as initial baseline
   */
  private captureInitialValues() {
    this.initialValues = {
      pastHistory: this.pastHistory.value,
      personalHistory: this.personalHistory.value,
      familyHistory: this.familyHistory.value,
      presentMedication: this.presentMedication.value,
      allergies: this.allergies.value,
      surgicalHistory: this.surgicalHistory.value,
      pastHistoryHasRisk: this.pastHistoryHasRisk,
      personalHistoryHasRisk: this.personalHistoryHasRisk,
      familyHistoryHasRisk: this.familyHistoryHasRisk,
    };
  }

  /**
   * Revert all fields to previously captured initial values
   */
  revertToInitialValues() {
    runInAction(() => {
      if (this.initialValues) {
        this.pastHistory.value = this.initialValues.pastHistory;
        this.personalHistory.value = this.initialValues.personalHistory;
        this.familyHistory.value = this.initialValues.familyHistory;
        this.presentMedication.value = this.initialValues.presentMedication;
        this.allergies.value = this.initialValues.allergies;
        this.surgicalHistory.value = this.initialValues.surgicalHistory;
        this.pastHistoryHasRisk = this.initialValues.pastHistoryHasRisk;
        this.personalHistoryHasRisk = this.initialValues.personalHistoryHasRisk;
        this.familyHistoryHasRisk = this.initialValues.familyHistoryHasRisk;
      } else {
        // No initial values captured (shouldn't happen), clear everything
        this.pastHistory.value = "";
        this.personalHistory.value = "";
        this.familyHistory.value = "";
        this.presentMedication.value = "";
        this.allergies.value = "";
        this.surgicalHistory.value = "";
        this.pastHistoryHasRisk = false;
        this.personalHistoryHasRisk = false;
        this.familyHistoryHasRisk = false;
      }

      // Clear errors
      this.pastHistoryRiskError = "";
      this.personalHistoryRiskError = "";
      this.familyHistoryRiskError = "";

      // Reset submit state
      this.submitState = DataState.init();
    });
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
    if (!this.initialValues) {
      return false;
    }
    
    return (
      this.pastHistory.value !== this.initialValues.pastHistory ||
      this.personalHistory.value !== this.initialValues.personalHistory ||
      this.familyHistory.value !== this.initialValues.familyHistory ||
      this.presentMedication.value !== this.initialValues.presentMedication ||
      this.allergies.value !== this.initialValues.allergies ||
      this.surgicalHistory.value !== this.initialValues.surgicalHistory ||
      this.pastHistoryHasRisk !== this.initialValues.pastHistoryHasRisk ||
      this.personalHistoryHasRisk !== this.initialValues.personalHistoryHasRisk ||
      this.familyHistoryHasRisk !== this.initialValues.familyHistoryHasRisk
    );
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
          // Treat 404 as "no data yet" - show editable form
          this.hasData = false;
          this.isEditing = true;
          this.loadState = DataState.data(undefined);
          this.captureInitialValues();
        });
        return;
      }

      const medicalHistory = result.data;

      runInAction(() => {
        if (!medicalHistory) {
          // No data exists yet - start in edit/create mode
          this.hasData = false;
          this.isEditing = true;
          this.loadState = DataState.data(undefined);
          this.captureInitialValues();
          logger.info("No medical history found - ready for initial entry");
        } else {
          // Data exists - show read-only view with Edit button
          this.pastHistory.value = medicalHistory.pastHistory || "";
          this.personalHistory.value = medicalHistory.personalHistory || "";
          this.familyHistory.value = medicalHistory.familyHistory || "";
          this.presentMedication.value = medicalHistory.presentMedication || "";
          this.allergies.value = medicalHistory.allergies || "";
          this.surgicalHistory.value = medicalHistory.surgicalHistory || "";

          this.pastHistoryHasRisk = medicalHistory.pastHistoryHasRisk ?? false;
          this.personalHistoryHasRisk = medicalHistory.personalHistoryHasRisk ?? false;
          this.familyHistoryHasRisk = medicalHistory.familyHistoryHasRisk ?? false;

          this.pastHistoryRiskError = "";
          this.personalHistoryRiskError = "";
          this.familyHistoryRiskError = "";

          this.hasData = true;
          this.isEditing = false;
          this.loadState = DataState.data(undefined);
          this.captureInitialValues();
          logger.info("Medical history loaded - showing read-only view");
        }
      });

      logger.info("=== ✅ medicalLoadProfile completed successfully ===");
    } catch (error) {
      logger.error("❌ Unexpected error loading medical history:", error);
      runInAction(() => {
        // On unexpected error, also treat as "no data"
        this.hasData = false;
        this.isEditing = true;
        this.loadState = DataState.data(undefined);
        this.captureInitialValues();
      });
    }
  }

  /**
   * Submit form to create or update medical history
   * @param options.showSuccessToast - Whether to show success toast (default: true)
   * @param options.exitEditMode - Whether to exit edit mode after successful save (default: false)
   */
  async submitForm(options?: { showSuccessToast?: boolean; exitEditMode?: boolean }): Promise<boolean> {
    const showSuccessToast = options?.showSuccessToast ?? true;
    const exitEditMode = options?.exitEditMode ?? false;
    
    if (this.patientId === null) {
      logger.error("❌ Patient ID is not set. Cannot submit form.");
      toast.error(this.t("submit_error_missing_patient_id", { ns: medicalHistoryNamespace }));
      return false;
    }

    // Check if form is completely empty
    if (this.isFormEmpty) {
      toast.error(this.t("submit_error_empty_form", { 
        ns: medicalHistoryNamespace,
        defaultValue: "Please fill in at least one field before saving"
      }));
      return false;
    }

    if (!this.form.validateForm()) {
      toast.error("Please fix validation errors before submitting");
      return false;
    }

    runInAction(() => {
      this.submitState = DataState.loading();
    });

    try {
      const updateReq = {
        patientId: this.patientId,
        pastHistory: this.pastHistory.value || null,
        personalHistory: this.personalHistory.value || null,
        familyHistory: this.familyHistory.value || null,
        presentMedication: this.presentMedication.value || null,
        allergies: this.allergies.value || null,
        surgicalHistory: this.surgicalHistory.value || null,
        pastHistoryHasRisk: this.pastHistoryHasRisk,
        personalHistoryHasRisk: this.personalHistoryHasRisk,
        familyHistoryHasRisk: this.familyHistoryHasRisk,
      };

      logger.info("💾 Submitting medical history for patient:", this.patientId);
      
      // Use CREATE endpoint if no data exists, UPDATE if data already exists
      let updateResult;
      if (!this.hasData) {
        logger.info("📝 Creating medical history (first entry)");
        updateResult = await createMedicalHistory(updateReq);
      } else {
        logger.info("✏️ Updating medical history");
        updateResult = await updateMedicalHistory(this.patientId, updateReq);
      }

      if (updateResult.isError()) {
        logger.error("❌ Medical history save failed:", updateResult.error);
        runInAction(() => {
          this.submitState = DataState.error(updateResult.error);
        });
        toast.error(this.t("submit_error_message", { ns: medicalHistoryNamespace }));
        return false;
      }

      const updatedData = updateResult.data;

      // Guard against undefined data
      if (!updatedData) {
        logger.error("❌ No data returned from save operation");
        runInAction(() => {
          this.submitState = DataState.error(new AppError({
            message: "No data returned from save operation",
            description: null
          }));
        });
        toast.error(this.t("submit_error_message", { ns: medicalHistoryNamespace }));
        return false;
      }

      runInAction(() => {
        // Update all fields with response
        this.pastHistory.value = updatedData.pastHistory || "";
        this.personalHistory.value = updatedData.personalHistory || "";
        this.familyHistory.value = updatedData.familyHistory || "";
        this.presentMedication.value = updatedData.presentMedication || "";
        this.allergies.value = updatedData.allergies || "";
        this.surgicalHistory.value = updatedData.surgicalHistory || "";

        this.pastHistoryHasRisk = updatedData.pastHistoryHasRisk ?? false;
        this.personalHistoryHasRisk = updatedData.personalHistoryHasRisk ?? false;
        this.familyHistoryHasRisk = updatedData.familyHistoryHasRisk ?? false;

        // Clear errors
        this.pastHistoryRiskError = "";
        this.personalHistoryRiskError = "";
        this.familyHistoryRiskError = "";

        // After first save, mark as having data
        this.hasData = true;
        this.submitState = DataState.data(undefined);
        this.captureInitialValues();

        // Exit edit mode if requested
        if (exitEditMode) {
          this.isEditing = false;
        }
      });

      if (showSuccessToast) {
        toast.success(this.t("submit_success_message", { ns: medicalHistoryNamespace }));
      }
      logger.info("=== ✅ Medical history saved successfully ===");
      return true;
    } catch (error) {
      logger.error("❌ Error saving medical history:", error);
      runInAction(() => {
        this.submitState = DataState.init();
      });
      toast.error(this.t("submit_error_message", { ns: medicalHistoryNamespace }));
      return false;
    }
  }
}