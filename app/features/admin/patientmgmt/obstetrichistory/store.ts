import { DataState } from "@/ui/utils/data-state";
import { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { makeAutoObservable, runInAction } from "mobx";
import { toast } from "sonner";
import { logger } from "@/core/utils/logger";
import { Gender } from "@/domain/common/models/gender";
import type { TFunction } from "i18next";
import { obstetricHistoryNamespace } from "@/i18n/namespaces";
import {
  getObstetricSummary,
  updateObstetricSummary,
  getObstetricHistory,
  createObstetricHistory,
    createObstetricSummary,
} from "./services";

// Import validators
import {
  buildGravidaValidator,
  buildParaValidator,
  buildTermBirthsValidator,
  buildPretermBirthsValidator,
  buildMiscarriagesValidator,
  buildAbortionsValidator,
  buildLivingChildrenValidator,
  buildPregnancyNoValidator,
  buildPregnancyYearValidator,
  buildPregnancyOutcomeValidator,
  buildGestationalAgeTextValidator,
  buildDeliveryModeValidator,
  buildBabyWeightValidator,
  buildRisksValidator,
  validateGTPALConsistency,
  buildRemarksValidator,
} from "@/domain/validation/obshistory-validation";


export interface ObstetricHistoryRow {
  pregnancyNo: FieldState<string>;
  pregnancyYear: FieldState<string>;
  pregnancyOutcome: FieldState<string>;
  gestationalAge: FieldState<string>;
  modeOfDelivery: FieldState<string>;
  babyGender: FieldState<string>;
  babyWeight: FieldState<string>;
  risks: FieldState<string>;
  remarks: FieldState<string>;
}

export interface ObstetricHistoryStoreProps {
  t: TFunction;
}

export class ObstetricHistoryStore {
  t: TFunction;
  form = new FieldsController();

  // Main form fields with validators
  gravida!: FieldState<string>;
  para!: FieldState<string>;
  totalTermBirths!: FieldState<string>;
  totalPretermBirths!: FieldState<string>;
  totalAbortions!: FieldState<string>;
  totalLivingChildren!: FieldState<string>;
  totalMiscarriages!: FieldState<string>;
  ObstetricHistory: ObstetricHistoryRow[] = [];

  // Modal fields
  modalFields = {
    pregnancyNo: null as FieldState<string> | null,
    yearField: null as FieldState<Date | null> | null,
    outcomeField: null as FieldState<string> | null,
    gestationalAgeField: null as FieldState<string> | null,
    deliveryModeField: null as FieldState<string> | null,
    babyGenderField: null as FieldState<Gender | null> | null,
    babyWeightField: null as FieldState<string> | null,
    risksField: null as FieldState<string> | null,
    remarksField: null as FieldState<string> | null,
  };

  // modal editing index (null = create mode)
  modalEditingIndex: number | null = null;

  // Data states
  loadState: DataState<void> = DataState.init();
  submitState: DataState<void> = DataState.init();
  modalSaveState: DataState<void> = DataState.init();

  get modalIsEditing() {
    return this.modalEditingIndex !== null;
  }

  private patientId: number | null = null;
  private initialPregnancySummary: {
    gravida: string;
    para: string;
    totalTermBirths: string;
    totalPretermBirths: string;
    totalMiscarriages: string;
    totalAbortions: string;
    totalLivingChildren: string;
  } | null = null;
  private initialExistingValues: any[] | null = null;
  hasSummaryData = false;

  

  constructor({ t }: ObstetricHistoryStoreProps) {
    this.t = t;
    
    makeAutoObservable(this, {
      loadState: true,
      submitState: true,
      modalSaveState: true,
      form: false,
    });
    
    this.initFields();
    this.initializeModalFields("");
  }

  private initFields() {
    // Initialize with validators
    this.gravida = this.form.field<string>("gravida", "", {
      validator: buildGravidaValidator(false),
    });
    this.para = this.form.field<string>("para", "", {
      validator: buildParaValidator(false),
    });
    this.totalTermBirths = this.form.field<string>("totalTermBirths", "", {
      validator: buildTermBirthsValidator(false),
    });
    this.totalPretermBirths = this.form.field<string>("totalPretermBirths", "", {
      validator: buildPretermBirthsValidator(false),
    });
    this.totalAbortions = this.form.field<string>("totalAbortions", "", {
      validator: buildAbortionsValidator(false),
    });
    this.totalLivingChildren = this.form.field<string>("totalLivingChildren", "", {
      validator: buildLivingChildrenValidator(false),
    });
    this.totalMiscarriages = this.form.field<string>("totalMiscarriages", "", {
      validator: buildMiscarriagesValidator(false),
    });
  }

  private formatPregnancyYear(date: Date | null): string | null {
    if (!date) return null;
    return date.toISOString().split('T')[0];
  }

  private formatPregnancyYearForDisplay(date: Date | null): string {
    if (!date) return "";
    return date.getFullYear().toString();
  }

  get hasUnsavedChanges(): boolean {
    if (!this.initialPregnancySummary || !this.initialExistingValues) {
      return false;
    }
    const pregnancySummaryChanged =
      this.gravida.value !== this.initialPregnancySummary.gravida ||
      this.para.value !== this.initialPregnancySummary.para ||
      this.totalTermBirths.value !== this.initialPregnancySummary.totalTermBirths ||
      this.totalPretermBirths.value !== this.initialPregnancySummary.totalPretermBirths ||
      this.totalMiscarriages.value !== this.initialPregnancySummary.totalMiscarriages ||
      this.totalAbortions.value !== this.initialPregnancySummary.totalAbortions ||
      this.totalLivingChildren.value !== this.initialPregnancySummary.totalLivingChildren;

    const existingChanged =
      JSON.stringify(this.getExistingObstetricValues()) !==
      JSON.stringify(this.initialExistingValues);

    return pregnancySummaryChanged || existingChanged;
  }

  get hasUnsavedModalChanges(): boolean {
    if (!this.modalFields.yearField) return false;
    return (
      this.modalFields.yearField.value !== null ||
      (this.modalFields.outcomeField?.value ?? "") !== "" ||
      (this.modalFields.gestationalAgeField?.value ?? "") !== "" ||
      (this.modalFields.deliveryModeField?.value ?? "") !== "" ||
      this.modalFields.babyGenderField?.value !== null ||
      (this.modalFields.babyWeightField?.value ?? "") !== "" ||
      (this.modalFields.risksField?.value ?? "") !== "" ||
      (this.modalFields.remarksField?.value ?? "") !== ""
    );
  }

  // Check if summary has any data
  hasAnySummaryData(): boolean {
    return !!(
      this.gravida.value ||
      this.para.value ||
      this.totalTermBirths.value ||
      this.totalPretermBirths.value ||
      this.totalAbortions.value ||
      this.totalLivingChildren.value ||
      this.totalMiscarriages.value
    );
  }

  // Check if modal has any data
  hasAnyModalData(): boolean {
    return !!(
      this.modalFields.yearField?.value ||
      this.modalFields.outcomeField?.value ||
      this.modalFields.gestationalAgeField?.value ||
      this.modalFields.deliveryModeField?.value ||
      this.modalFields.babyGenderField?.value ||
      this.modalFields.babyWeightField?.value ||
      this.modalFields.risksField?.value ||
      this.modalFields.remarksField?.value
    );
  }

  // Validate GTPAL consistency
  validateGTPAL(): string | null {
    const g = Number(this.gravida.value) || 0;
    const p = Number(this.para.value) || 0;
    const t = Number(this.totalTermBirths.value) || 0;
    const pt = Number(this.totalPretermBirths.value) || 0;
    const a = Number(this.totalAbortions.value) || 0;
    const m = Number(this.totalMiscarriages.value) || 0;
    const l = Number(this.totalLivingChildren.value) || 0;
    return validateGTPALConsistency(g, p, t, pt, a, m, l);
  }

  // Validate all summary fields
  validateSummaryFields(): boolean {
    let isValid = true;
    // Validate individual fields
    const fields = [
      this.gravida,
      this.para,
      this.totalTermBirths,
      this.totalPretermBirths,
      this.totalAbortions,
      this.totalLivingChildren,
      this.totalMiscarriages,
    ];
    for (const field of fields) {
      field.validate();
      if (field.error) {
        isValid = false;
      }
    }
    // Validate GTPAL consistency
    const consistencyError = this.validateGTPAL();
    if (consistencyError) {
      toast.warning(this.t("validation_gtpal_warning", {
        ns: obstetricHistoryNamespace,
        message: consistencyError
      }));
      // Don't block save, just warn
    }
    return isValid;
  }

  // Validate modal fields
  validateModalFields(): boolean {
    let isValid = true;
    if (this.modalFields.yearField) {
      this.modalFields.yearField.validate();
      if (this.modalFields.yearField.error) isValid = false;
    }
    if (this.modalFields.outcomeField) {
      this.modalFields.outcomeField.validate();
      if (this.modalFields.outcomeField.error) isValid = false;
    }
    if (this.modalFields.gestationalAgeField) {
      this.modalFields.gestationalAgeField.validate();
      if (this.modalFields.gestationalAgeField.error) isValid = false;
    }
    if (this.modalFields.deliveryModeField) {
      this.modalFields.deliveryModeField.validate();
      if (this.modalFields.deliveryModeField.error) isValid = false;
    }
    if (this.modalFields.babyWeightField) {
      this.modalFields.babyWeightField.validate();
      if (this.modalFields.babyWeightField.error) isValid = false;
    }
    if (this.modalFields.risksField) {
      this.modalFields.risksField.validate();
      if (this.modalFields.risksField.error) isValid = false;
    }
    if (this.modalFields.remarksField) {
      this.modalFields.remarksField.validate();
      if (this.modalFields.remarksField.error) isValid = false;
    }
    return isValid;
  }

  // Initialize modal fields with validators
  initializeModalFields(pregnancyNo: string) {
    this.modalFields.pregnancyNo = this.form.field<string>("pregnancyNo", pregnancyNo, {
      validator: buildPregnancyNoValidator(false),
    });
    this.modalFields.yearField = this.form.field<Date | null>("yearField", null, {
      validator: buildPregnancyYearValidator(false),
    });
    this.modalFields.outcomeField = this.form.field<string>("outcomeField", "", {
      validator: buildPregnancyOutcomeValidator(false),
    });
    this.modalFields.gestationalAgeField = this.form.field<string>("gestationalAgeField", "", {
      validator: buildGestationalAgeTextValidator(false),
    });
    this.modalFields.deliveryModeField = this.form.field<string>("deliveryModeField", "", {
      validator: buildDeliveryModeValidator(false),
    });
    this.modalFields.babyGenderField = this.form.field<Gender | null>("babyGenderField", null);
    this.modalFields.babyWeightField = this.form.field<string>("babyWeightField", "", {
      validator: buildBabyWeightValidator(false),
    });
    this.modalFields.risksField = this.form.field<string>("risksField", "", {
      validator: buildRisksValidator(false),
    });
    this.modalFields.remarksField = this.form.field<string>("remarksField", "", {
      validator: buildRemarksValidator(false),
    });
  }

 
  /**
 * Open modal for editing an existing ObstetricHistory row.
 */
openModalForEdit(index: number) {
  if (index < 0 || index >= this.ObstetricHistory.length) {
    this.modalEditingIndex = null;
    return;
  }
  
  const row = this.ObstetricHistory[index];
  
  runInAction(() => {
    // Always initialize modal fields with the current pregnancy number
    const pregnancyNo = row.pregnancyNo.value ?? "";
    this.initializeModalFields(pregnancyNo);
    
    // Explicitly set pregnancy number after initialization
    if (this.modalFields.pregnancyNo) {
      this.modalFields.pregnancyNo.value = pregnancyNo;
    }
    
    // Parse and set year field
    if (this.modalFields.yearField) {
      const yearVal = row.pregnancyYear.value;
      let parsed: Date | null = null;
      if (yearVal) {
        // Try parsing as ISO date first
        const maybeIso = new Date(yearVal);
        if (!isNaN(maybeIso.getTime())) {
          parsed = maybeIso;
        } else if (/^\d{4}$/.test(yearVal)) {
          // If it's just a year like "2025", create January 1st of that year
          parsed = new Date(Number(yearVal), 0, 1);
        }
      }
      this.modalFields.yearField.value = parsed;
    }
    
    // Set other text fields
    if (this.modalFields.outcomeField) {
      this.modalFields.outcomeField.value = row.pregnancyOutcome.value ?? "";
    }
    if (this.modalFields.gestationalAgeField) {
      this.modalFields.gestationalAgeField.value = row.gestationalAge.value ?? "";
    }
    if (this.modalFields.deliveryModeField) {
      this.modalFields.deliveryModeField.value = row.modeOfDelivery.value ?? "";
    }
    
    // Set baby gender - find matching Gender enum value
    if (this.modalFields.babyGenderField) {
      const genderValue = row.babyGender.value;
      console.log("🔍 Editing - Gender value from row:", genderValue);
      console.log("🔍 Available Gender.values:", Gender.values);
      
      if (genderValue) {
        // Find matching Gender object from Gender.values
        const match = Gender.values.find((g: Gender) => {
          const matches = 
            g.value === genderValue || 
            g.label === genderValue ||
            g.value?.toLowerCase() === genderValue?.toLowerCase() ||
            g.label?.toLowerCase() === genderValue?.toLowerCase();
          return matches;
        });
        
        console.log("🔍 Found gender match:", match);
        this.modalFields.babyGenderField.value = match ?? null;
      } else {
        this.modalFields.babyGenderField.value = null;
      }
    }
    
    // Set remaining fields
    if (this.modalFields.babyWeightField) {
      this.modalFields.babyWeightField.value = row.babyWeight.value ?? "";
    }
    if (this.modalFields.risksField) {
      this.modalFields.risksField.value = row.risks.value ?? "";
    }
    if (this.modalFields.remarksField) {
      this.modalFields.remarksField.value = row.remarks.value ?? "";
    }

    // Set editing index and reset save state
    this.modalEditingIndex = index;
    this.modalSaveState = DataState.init();
    
    console.log("✅ Modal fields populated for editing index:", index);
  });
}

  resetModalFields() {
    this.modalFields.pregnancyNo = null;
    this.modalFields.yearField = null;
    this.modalFields.outcomeField = null;
    this.modalFields.gestationalAgeField = null;
    this.modalFields.deliveryModeField = null;
    this.modalFields.babyGenderField = null;
    this.modalFields.babyWeightField = null;
    this.modalFields.risksField = null;
    this.modalFields.remarksField = null;
    this.modalEditingIndex = null;
  }

  async saveModalData() {
    if (this.patientId === null) {
      toast.error(this.t("submit_error_missing_patient_id", { ns: obstetricHistoryNamespace }));
      throw new Error("Patient ID is missing");
    }

    if (!this.hasAnyModalData()) {
      toast.error(this.t("validation_at_least_one_field", { ns: obstetricHistoryNamespace }));
      throw new Error("No data to save");
    }

    if (!this.validateModalFields()) {
      toast.error(this.t("validation_fix_errors", { ns: obstetricHistoryNamespace }));
      throw new Error("Validation failed");
    }

    logger.info("=== 🚀 Creating obstetric history record ===");

    runInAction(() => {
      this.modalSaveState = DataState.loading();
    });

    // If modalEditingIndex is set -> update in-memory row (edit mode)
    if (this.modalEditingIndex !== null && this.modalEditingIndex >= 0 && this.modalEditingIndex < this.ObstetricHistory.length) {
      try {
        const idx = this.modalEditingIndex;
        runInAction(() => {
          const row = this.ObstetricHistory[idx];
          row.pregnancyNo.value = this.modalFields.pregnancyNo?.value ?? row.pregnancyNo.value;
          row.pregnancyYear.value = this.modalFields.yearField?.value ? this.formatPregnancyYearForDisplay(this.modalFields.yearField.value as Date) : row.pregnancyYear.value;
          row.pregnancyOutcome.value = this.modalFields.outcomeField?.value ?? row.pregnancyOutcome.value;
          row.gestationalAge.value = this.modalFields.gestationalAgeField?.value ?? row.gestationalAge.value;
          row.modeOfDelivery.value = this.modalFields.deliveryModeField?.value ?? row.modeOfDelivery.value;
          row.babyGender.value = this.modalFields.babyGenderField?.value ? (this.modalFields.babyGenderField.value as any).value ?? String(this.modalFields.babyGenderField.value) : row.babyGender.value;
          row.babyWeight.value = this.modalFields.babyWeightField?.value ?? row.babyWeight.value;
          row.risks.value = this.modalFields.risksField?.value ?? row.risks.value;
          row.remarks.value = this.modalFields.remarksField?.value ?? row.remarks.value;

          this.modalSaveState = DataState.data(undefined);
          this.captureInitialValues();
        });

        this.resetModalFields();
        this.modalEditingIndex = null;
        toast.success(this.t("submit_success_history_updated", { ns: obstetricHistoryNamespace }));
        return {
          pregnancyNo: this.ObstetricHistory[idx]?.pregnancyNo?.value ?? null
        };
      } catch (err) {
        runInAction(() => {
          this.modalSaveState = DataState.error(err as any);
        });
        toast.error(this.t("submit_error_message", { ns: obstetricHistoryNamespace }));
        throw err;
      }
    }

    try {
      const historyPayload = {
        patientId: this.patientId,
        pregnancyNo: this.modalFields.pregnancyNo?.value ? Number(this.modalFields.pregnancyNo.value) : null,
        pregnancyYear: this.formatPregnancyYear(this.modalFields.yearField?.value ?? null),
        pregnancyOutcome: this.modalFields.outcomeField?.value ?? "",
        gestationalAge: this.modalFields.gestationalAgeField?.value ?? "",
        modeOfDelivery: this.modalFields.deliveryModeField?.value ?? "",
        babyGender: this.modalFields.babyGenderField?.value?.value ?? "",
        babyWeight: this.modalFields.babyWeightField?.value ?? "",
        risks: this.modalFields.risksField?.value ?? "",
        remarks: this.modalFields.remarksField?.value ?? "",
      };

      logger.info("📤 Sending payload:", historyPayload);

      const result = await createObstetricHistory(this.patientId, historyPayload);

      if (result.isData()) {
        logger.info("✅ Obstetric history created:", result.data);

        runInAction(() => {
          this.ObstetricHistory.push({
            pregnancyNo: this.form.field<string>("pregnancyNo", this.modalFields.pregnancyNo?.value ?? ""),
            pregnancyYear: this.form.field<string>("pregnancyYear", this.formatPregnancyYearForDisplay(this.modalFields.yearField?.value ?? null)),
            pregnancyOutcome: this.form.field<string>("pregnancyOutcome", this.modalFields.outcomeField?.value ?? ""),
            gestationalAge: this.form.field<string>("gestationalAge", this.modalFields.gestationalAgeField?.value ?? ""),
            modeOfDelivery: this.form.field<string>("modeOfDelivery", this.modalFields.deliveryModeField?.value ?? ""),
            babyGender: this.form.field<string>("babyGender", this.modalFields.babyGenderField?.value?.value ?? ""),
            babyWeight: this.form.field<string>("babyWeight", this.modalFields.babyWeightField?.value ?? ""),
            risks: this.form.field<string>("risks", this.modalFields.risksField?.value ?? ""),
            remarks: this.form.field<string>("remarks", this.modalFields.remarksField?.value ?? ""),
          });

          this.modalSaveState = DataState.data(undefined);
          this.captureInitialValues();
        });

        this.resetModalFields();
        toast.success(this.t("submit_success_history_added", { ns: obstetricHistoryNamespace }));
        return result.data;
      } else {
        logger.error("❌ Error:", result.error);
        throw result.error;
      }
    } catch (error) {
      logger.error("❌ Failed:", error);
      runInAction(() => {
        this.modalSaveState = DataState.error(error as any);
      });
      toast.error(this.t("submit_error_message", { ns: obstetricHistoryNamespace }));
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
      remarks: row.remarks.value,
    }));
  }

  private captureInitialValues() {
    this.initialPregnancySummary = {
      gravida: this.gravida.value,
      para: this.para.value,
      totalTermBirths: this.totalTermBirths.value,
      totalPretermBirths: this.totalPretermBirths.value,
      totalMiscarriages: this.totalMiscarriages.value,
      totalAbortions: this.totalAbortions.value,
      totalLivingChildren: this.totalLivingChildren.value,
    };
    this.initialExistingValues = JSON.parse(JSON.stringify(this.getExistingObstetricValues()));
  }

  private populateSummaryFields(summary: any) {
    this.gravida.value = summary.gravida != null ? String(summary.gravida) : "";
    this.para.value = summary.para != null ? String(summary.para) : "";
    this.totalTermBirths.value = summary.totalTermBirths != null ? String(summary.totalTermBirths) : "";
    this.totalPretermBirths.value = summary.totalPretermBirths != null ? String(summary.totalPretermBirths) : "";
    this.totalAbortions.value = summary.totalAbortions != null ? String(summary.totalAbortions) : "";
    this.totalLivingChildren.value = summary.totalLivingChildren != null ? String(summary.totalLivingChildren) : "";
    this.totalMiscarriages.value = summary.totalMiscarriages != null ? String(summary.totalMiscarriages) : "";

    this.hasSummaryData = !!(
      summary.gravida || summary.para || summary.totalTermBirths || 
      summary.totalPretermBirths || summary.totalAbortions || 
      summary.totalLivingChildren || summary.totalMiscarriages
    );
  }

  async loadObstetricHistory(patientId: number) {
    this.patientId = patientId;
    logger.info("=== 🚀 Loading obstetric history ===");

    runInAction(() => {
      this.loadState = DataState.loading();
    });

    try {
      const summaryResult = await getObstetricSummary(patientId);
      if (summaryResult.isData()) {
        runInAction(() => {
          this.populateSummaryFields(summaryResult.data);
        });
      } else {
        logger.info("No summary found, using defaults");
        runInAction(() => {
          this.populateSummaryFields({
            gravida: null,
            para: null,
            totalTermBirths: null,
            totalPretermBirths: null,
            totalAbortions: null,
            totalLivingChildren: null,
            totalMiscarriages: null,
          });
        });
      }

      const historyResult = await getObstetricHistory(patientId);
      if (historyResult.isData()) {
        const historyItems = historyResult.data || [];
        runInAction(() => {
          if (historyItems.length > 0) {
            this.ObstetricHistory = historyItems.map((item: any) => ({
              pregnancyNo: this.form.field<string>("pregnancyNo", item.pregnancyNo != null ? String(item.pregnancyNo) : ""),
              pregnancyYear: this.form.field<string>("pregnancyYear", item.pregnancyYear ?? ""),
              pregnancyOutcome: this.form.field<string>("pregnancyOutcome", item.pregnancyOutcome ?? ""),
              gestationalAge: this.form.field<string>("gestationalAge", item.gestationalAge ?? ""),
              modeOfDelivery: this.form.field<string>("modeOfDelivery", item.modeOfDelivery ?? ""),
              babyGender: this.form.field<string>("babyGender", item.babyGender ?? ""),
              babyWeight: this.form.field<string>("babyWeight", item.babyWeight ?? ""),
              risks: this.form.field<string>("risks", item.risks ?? ""),
              remarks: this.form.field<string>("remarks", item.remarks ?? ""),
            }));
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
      logger.error("❌ Unexpected error loading obstetric history:", err);
      runInAction(() => {
        this.loadState = DataState.error(err as any);
      });
      toast.error(this.t("load_error_message", { ns: obstetricHistoryNamespace }));
    }
  }
// async submitForm(): Promise<boolean> {
//   if (this.patientId === null) {
//     toast.error(this.t("submit_error_missing_patient_id", { ns: obstetricHistoryNamespace }));
//     return false;
//   }

//   if (!this.hasAnySummaryData()) {
//     toast.error(this.t("validation_at_least_one_field", { ns: obstetricHistoryNamespace }));
//     return false;
//   }

//   if (!this.validateSummaryFields()) {
//     toast.error(this.t("validation_fix_errors", { ns: obstetricHistoryNamespace }));
//     return false;
//   }

//   logger.info("=== 🚀 Submitting obstetric summary ===");

//   runInAction(() => {
//     this.submitState = DataState.loading();
//   });

//   try {
//     const summaryPayload = {
//       gravida: this.gravida.value ? Number(this.gravida.value) : null,
//       para: this.para.value ? Number(this.para.value) : null,
//       totalTermBirths: this.totalTermBirths.value ? Number(this.totalTermBirths.value) : null,
//       totalPretermBirths: this.totalPretermBirths.value ? Number(this.totalPretermBirths.value) : null,
//       totalAbortions: this.totalAbortions.value ? Number(this.totalAbortions.value) : null,
//       totalLivingChildren: this.totalLivingChildren.value ? Number(this.totalLivingChildren.value) : null,
//       totalMiscarriages: this.totalMiscarriages.value ? Number(this.totalMiscarriages.value) : null,
//     };

//     // Use CREATE endpoint if no summary data exists, otherwise use UPDATE
//     const summaryResult = this.hasSummaryData
//       ? await updateObstetricSummary(this.patientId, summaryPayload)
//       : await createObstetricSummary(this.patientId, summaryPayload);

//     if (!summaryResult.isData()) {
//       throw summaryResult.getError();
//     }

//     runInAction(() => {
//       this.populateSummaryFields(summaryResult.data);
//       this.submitState = DataState.data(undefined);
//       this.captureInitialValues();
//     });

//     toast.success(this.t("submit_success_summary", { ns: obstetricHistoryNamespace }));
//     return true;
//   } catch (error) {
//     logger.error("❌ Failed:", error);
//     runInAction(() => {
//       this.submitState = DataState.error(error as any);
//     });
//     toast.error(this.t("submit_error_message", { ns: obstetricHistoryNamespace }));
//     return false;
//   }
// }
  async submitForm(): Promise<boolean> {
    if (this.patientId === null) {
      toast.error(this.t("submit_error_missing_patient_id", { ns: obstetricHistoryNamespace }));
      return false;
    }

    if (!this.hasAnySummaryData()) {
      toast.error(this.t("validation_at_least_one_field", { ns: obstetricHistoryNamespace }));
      return false;
    }

    if (!this.validateSummaryFields()) {
      toast.error(this.t("validation_fix_errors", { ns: obstetricHistoryNamespace }));
      return false;
    }

    logger.info("=== 🚀 Submitting obstetric summary ===");

    runInAction(() => {
      this.submitState = DataState.loading();
    });

    try {
      const summaryPayload = {
        gravida: this.gravida.value ? Number(this.gravida.value) : null,
        para: this.para.value ? Number(this.para.value) : null,
        totalTermBirths: this.totalTermBirths.value ? Number(this.totalTermBirths.value) : null,
        totalPretermBirths: this.totalPretermBirths.value ? Number(this.totalPretermBirths.value) : null,
        totalAbortions: this.totalAbortions.value ? Number(this.totalAbortions.value) : null,
        totalLivingChildren: this.totalLivingChildren.value ? Number(this.totalLivingChildren.value) : null,
        totalMiscarriages: this.totalMiscarriages.value ? Number(this.totalMiscarriages.value) : null,
      };

      const summaryResult = await updateObstetricSummary(this.patientId, summaryPayload);

      if (!summaryResult.isData()) {
        throw summaryResult.getError();
      }

      runInAction(() => {
        this.populateSummaryFields(summaryResult.data);
        this.submitState = DataState.data(undefined);
        this.captureInitialValues();
      });

      toast.success(this.t("submit_success_summary", { ns: obstetricHistoryNamespace }));
      return true;
    } catch (error) {
      logger.error("❌ Failed:", error);
      runInAction(() => {
        this.submitState = DataState.error(error as any);
      });
      toast.error(this.t("submit_error_message", { ns: obstetricHistoryNamespace }));
      return false;
    }
  }

  deleteObstetricHistoryRow(index: number) {
  // Validate index bounds
  if (index < 0 || index >= this.ObstetricHistory.length) {
    toast.error(this.t("delete_error_invalid_index", { ns: obstetricHistoryNamespace }));
    return;
  }

  // Allow deletion even if it's the last entry
  runInAction(() => {
    this.ObstetricHistory.splice(index, 1);
    this.captureInitialValues(); // Update initial values after deletion
  });

  toast.success(this.t("delete_success_message", { ns: obstetricHistoryNamespace }));
}


  revertToInitialValues() {
    runInAction(() => {
      if (this.initialPregnancySummary) {
        this.gravida.value = this.initialPregnancySummary.gravida;
        this.para.value = this.initialPregnancySummary.para;
        this.totalTermBirths.value = this.initialPregnancySummary.totalTermBirths;
        this.totalPretermBirths.value = this.initialPregnancySummary.totalPretermBirths;
        this.totalAbortions.value = this.initialPregnancySummary.totalAbortions;
        this.totalLivingChildren.value = this.initialPregnancySummary.totalLivingChildren;
        this.totalMiscarriages.value = this.initialPregnancySummary.totalMiscarriages;
      } else {
        this.gravida.value = "";
        this.para.value = "";
        this.totalTermBirths.value = "";
        this.totalPretermBirths.value = "";
        this.totalAbortions.value = "";
        this.totalLivingChildren.value = "";
        this.totalMiscarriages.value = "";
      }

      if (this.initialExistingValues) {
        this.ObstetricHistory = this.initialExistingValues.map((item: any) => ({
          pregnancyNo: this.form.field<string>("pregnancyNo", item.pregnancyNo ?? ""),
          pregnancyYear: this.form.field<string>("pregnancyYear", item.pregnancyYear ?? ""),
          pregnancyOutcome: this.form.field<string>("pregnancyOutcome", item.pregnancyOutcome ?? ""),
          gestationalAge: this.form.field<string>("gestationalAge", item.gestationalAge ?? ""),
          modeOfDelivery: this.form.field<string>("modeOfDelivery", item.modeOfDelivery ?? ""),
          babyGender: this.form.field<string>("babyGender", item.babyGender ?? ""),
          babyWeight: this.form.field<string>("babyWeight", item.babyWeight ?? ""),
          risks: this.form.field<string>("risks", item.risks ?? ""),
          remarks: this.form.field<string>("remarks", item.remarks ?? ""),
        }));
      } else {
        this.ObstetricHistory = [];
      }

      this.submitState = DataState.init();
      this.hasSummaryData = this.hasAnySummaryData();
      this.captureInitialValues();
    });
  }


}


