import { DataState } from "@/ui/utils/data-state";
import { InputValue } from "@/ui/utils/input-value";
import { makeAutoObservable, runInAction } from "mobx";
import { toast } from "sonner";
import { logger } from "@/core/utils/logger";
import {
  getObstetricSummary,
  updateObstetricSummary,
  getObstetricHistory,
  createObstetricHistory
} from "./services";

export interface ObstetricHistoryRow {
  pregnancyNo: InputValue<string>;
  pregnancyYear: InputValue<string>;
  pregnancyOutcome: InputValue<string>;
  gestationalAge: InputValue<string>;
  
  modeOfDelivery: InputValue<string>;
  babyGender: InputValue<string>;
  babyWeight: InputValue<string>;
  risks: InputValue<string>;
  remarks: InputValue<string>;
}

export class ObstetricHistoryStore {
  // Main form fields
  gravida = new InputValue("");
  para = new InputValue("");
  totalTermBirths = new InputValue("");
  totalPretermBirths = new InputValue("");
  totalAbortions = new InputValue("");
  totalLivingChildren = new InputValue("");
  totalMiscarriages = new InputValue("");
  ObstetricHistory: ObstetricHistoryRow[] = [];

  // Modal fields
  modalFields = {
    pregnancyNo: new InputValue(""),
    yearField: new InputValue<Date | null>(null), // Date field for modal
    outcomeField: new InputValue(""),
    gestationalAgeField: new InputValue(""),
    deliveryModeField: new InputValue(""),
    babyGenderField: new InputValue(""),
    babyWeightField: new InputValue(""),
    risksField: new InputValue(""),
    remarksField: new InputValue(""),
  };

  // Data states
  loadState: DataState<void> = DataState.init();
  submitState: DataState<void> = DataState.init();
  modalSaveState: DataState<void> = DataState.init();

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

  constructor() {
    makeAutoObservable(this, {
      loadState: true,
      submitState: true,
      modalSaveState: true,
    });
  }

  // Helper method to format pregnancy year
  private formatPregnancyYear(date: Date | null): string | null {
    if (!date) return null;
    
    // Toggle between formats as needed:
    return date.toISOString().split('T')[0];  // "2025-11-21" (Full date)
    // return date.getFullYear().toString();   // "2025" (Year only - uncomment for future use)
  }

  // Helper method to format pregnancy year for display (string format)
  private formatPregnancyYearForDisplay(date: Date | null): string {
    if (!date) return "";
    
    // Toggle between formats as needed:
    // return date.toISOString().split('T')[0];  // "2025-11-21" (Full date)
    return date.getFullYear().toString();   // "2025" (Year only - uncomment for future use)
  }

  // Main form unsaved changes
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

  // Modal unsaved changes
  get hasUnsavedModalChanges(): boolean {
    return (
      this.modalFields.yearField.value !== null ||
      this.modalFields.outcomeField.value !== "" ||
      this.modalFields.gestationalAgeField.value !== "" ||
      this.modalFields.deliveryModeField.value !== "" ||
      this.modalFields.babyGenderField.value !== "" ||
      this.modalFields.babyWeightField.value !== "" ||
      this.modalFields.risksField.value !== "" ||
      this.modalFields.remarksField.value !== ""
    );
  }

  // Initialize modal fields
  initializeModalFields(pregnancyNo: string) {
    this.modalFields.pregnancyNo.value = pregnancyNo;
    this.modalFields.yearField.value = null;
    this.modalFields.outcomeField.value = "";
    this.modalFields.gestationalAgeField.value = "";
    this.modalFields.deliveryModeField.value = "";
    this.modalFields.babyGenderField.value = "";
    this.modalFields.babyWeightField.value = "";
    this.modalFields.risksField.value = "";
    this.modalFields.remarksField.value = "";
  }

  // Reset modal fields
  resetModalFields() {
    this.modalFields.pregnancyNo.value = "";
    this.modalFields.yearField.value = null;
    this.modalFields.outcomeField.value = "";
    this.modalFields.gestationalAgeField.value = "";
    this.modalFields.deliveryModeField.value = "";
    this.modalFields.babyGenderField.value = "";
    this.modalFields.babyWeightField.value = "";
    this.modalFields.risksField.value = "";
    this.modalFields.remarksField.value = "";
  }

  // Save modal data (Create new obstetric history record)
  async saveModalData() {
    if (this.patientId === null) {
      toast.error("Patient ID is missing. Please reload.");
      throw new Error("Patient ID is missing");
    }

    logger.info("=== 🚀 Creating single obstetric history record ===");

    runInAction(() => {
      this.modalSaveState = DataState.loading();
    });

    try {
      const historyPayload = {
        patientId: this.patientId,
        pregnancyNo: this.modalFields.pregnancyNo.value ? Number(this.modalFields.pregnancyNo.value) : null,
        pregnancyYear: this.formatPregnancyYear(this.modalFields.yearField.value),
        pregnancyOutcome: this.modalFields.outcomeField.value,
        gestationalAge: this.modalFields.gestationalAgeField.value,
        modeOfDelivery: this.modalFields.deliveryModeField.value,
        babyGender: this.modalFields.babyGenderField.value,
        babyWeight: this.modalFields.babyWeightField.value,
        risks: this.modalFields.risksField.value,
        remarks: this.modalFields.remarksField.value,
      };

      logger.info("📤 Sending payload:", historyPayload);

      const result = await createObstetricHistory(this.patientId, historyPayload);

      if (result.isData()) {
        logger.info("✅ Obstetric history created successfully:", result.data);

        runInAction(() => {
          // Add the new row to local state
          this.ObstetricHistory.push({
            pregnancyNo: new InputValue(this.modalFields.pregnancyNo.value),
            pregnancyYear: new InputValue(this.formatPregnancyYearForDisplay(this.modalFields.yearField.value)),
            pregnancyOutcome: new InputValue(this.modalFields.outcomeField.value),
            gestationalAge: new InputValue(this.modalFields.gestationalAgeField.value),
            modeOfDelivery: new InputValue(this.modalFields.deliveryModeField.value),
            babyGender: new InputValue(this.modalFields.babyGenderField.value),
            babyWeight: new InputValue(this.modalFields.babyWeightField.value),
            risks: new InputValue(this.modalFields.risksField.value),
            remarks: new InputValue(this.modalFields.remarksField.value),
          });

          this.modalSaveState = DataState.data(undefined);
          this.captureInitialValues();
        });

        // Reset modal fields after successful save
        this.resetModalFields();
        toast.success("Obstetric history added successfully!");
        return result.data;
      } else {
        logger.error("❌ Error creating obstetric history:", result.error);
        throw result.error;
      }
    } catch (error) {
      logger.error("❌ Failed to create obstetric history:", error);
      runInAction(() => {
        this.modalSaveState = DataState.init();
      });
      toast.error("Failed to add obstetric history. Please try again.");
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
  }

  async loadObstetricHistory(patientId: number) {
    this.patientId = patientId;

    logger.info("=== 🚀 Starting loadObstetricHistory ===");
    logger.info("Patient ID:", patientId);

    runInAction(() => {
      this.loadState = DataState.loading();
    });

    try {
      // Fetch obstetric summary
      logger.info("📡 Fetching obstetric summary for patient:", patientId);
      const summaryResult = await getObstetricSummary(patientId);

      if (summaryResult.isData()) {
        const summary = summaryResult.data;
        logger.info("✅ Obstetric summary loaded successfully:", summary);
        runInAction(() => {
          this.populateSummaryFields(summary);
        });
      } else {
        logger.error("❌ Error loading obstetric summary:", summaryResult.error);
        throw summaryResult.error;
      }

      // Fetch obstetric history
      logger.info("📡 Fetching obstetric history for patient:", patientId);
      const historyResult = await getObstetricHistory(patientId);

      if (historyResult.isData()) {
        const historyItems = historyResult.data;
        logger.info("✅ Obstetric history loaded successfully:", historyItems);

        runInAction(() => {
          if (historyItems.length > 0) {
            this.ObstetricHistory = historyItems.map((item: any) => ({
              pregnancyNo: new InputValue(item.pregnancyNo != null ? String(item.pregnancyNo) : ""),
              pregnancyYear: new InputValue(item.pregnancyYear ?? ""),
              pregnancyOutcome: new InputValue(item.pregnancyOutcome ?? ""),
              gestationalAge: new InputValue(item.gestationalAge ?? ""),
              modeOfDelivery: new InputValue(item.modeOfDelivery ?? ""),
              babyGender: new InputValue(item.babyGender ?? ""),
              babyWeight: new InputValue(item.babyWeight ?? ""),
              risks: new InputValue(item.risks ?? ""),
              remarks: new InputValue(item.remarks ?? ""),
            }));
          } else {
            this.ObstetricHistory = [];
          }
        });
      } else {
        logger.error("❌ Error loading obstetric history:", historyResult.error);
        throw historyResult.error;
      }

      runInAction(() => {
        this.loadState = DataState.data(undefined);
        this.captureInitialValues();
      });

      logger.info("=== ✅ loadObstetricHistory completed successfully ===");
    } catch (err: any) {
      logger.error("❌ Failed to load obstetric history:", err);
      runInAction(() => {
        this.loadState = DataState.init();
      });
      toast.error("Failed to load obstetric history. Please try again.");
    }
  }

  getExistingObstetricField(index: number, key: keyof ObstetricHistoryRow): InputValue<string> {
    if (index >= 0 && index < this.ObstetricHistory.length) {
      return this.ObstetricHistory[index][key];
    }
    return new InputValue("");
  }

  addObstetricRow() {
    this.ObstetricHistory.push({
      pregnancyNo: new InputValue(""),
      pregnancyYear: new InputValue(""),
      pregnancyOutcome: new InputValue(""),
      gestationalAge: new InputValue(""),
      modeOfDelivery: new InputValue(""),
      babyGender: new InputValue(""),
      babyWeight: new InputValue(""),
      risks: new InputValue(""),
      remarks: new InputValue(""),
    });
  }

  addObstetricRowWithData(data: {
    pregnancyNo: string;
    pregnancyYear: string;
    pregnancyOutcome: string;
    gestationalAge: string;
    modeOfDelivery: string;
    babyGender: string;
    babyWeight: string;
    risks: string;
    remarks: string;
  }) {
    this.ObstetricHistory.push({
      pregnancyNo: new InputValue(data.pregnancyNo),
      pregnancyYear: new InputValue(data.pregnancyYear),
      pregnancyOutcome: new InputValue(data.pregnancyOutcome),
      gestationalAge: new InputValue(data.gestationalAge),
      modeOfDelivery: new InputValue(data.modeOfDelivery),
      babyGender: new InputValue(data.babyGender),
      babyWeight: new InputValue(data.babyWeight),
      risks: new InputValue(data.risks),
      remarks: new InputValue(data.remarks),
    });
  }

  private isRowEmpty(row: ObstetricHistoryRow): boolean {
    return !row.pregnancyNo.value &&
      !row.pregnancyYear.value &&
      !row.pregnancyOutcome.value &&
      !row.gestationalAge.value &&
      !row.modeOfDelivery.value &&
      !row.babyGender.value &&
      !row.babyWeight.value &&
      !row.risks.value &&
      !row.remarks.value;
  }

  removeExistingObstetricRow(index: number) {
    if (this.ObstetricHistory.length > 1) {
      this.ObstetricHistory.splice(index, 1);
    } else {
      toast.error("At least one row is required");
    }
  }

  async submitForm() {
    if (this.patientId === null) {
      toast.error("Patient ID is missing. Please reload.");
      return;
    }

    logger.info("=== 🚀 Starting submitForm (Obstetric Summary only) ===");

    runInAction(() => {
      this.submitState = DataState.loading();
    });

    try {
      // Prepare and send obstetric summary ONLY
      const summaryPayload = {
        gravida: this.gravida.value ? Number(this.gravida.value) : null,
        para: this.para.value ? Number(this.para.value) : null,
        totalTermBirths: this.totalTermBirths.value ? Number(this.totalTermBirths.value) : null,
        totalPretermBirths: this.totalPretermBirths.value ? Number(this.totalPretermBirths.value) : null,
        totalAbortions: this.totalAbortions.value ? Number(this.totalAbortions.value) : null,
        totalLivingChildren: this.totalLivingChildren.value ? Number(this.totalLivingChildren.value) : null,
        totalMiscarriages: this.totalMiscarriages.value ? Number(this.totalMiscarriages.value) : null,
      };

      logger.info("📤 Sending obstetric summary payload:", summaryPayload);

      const summaryResult = await updateObstetricSummary(this.patientId, summaryPayload);

      if (!summaryResult.isData()) {
        logger.error("❌ Error updating obstetric summary:", summaryResult.error);
        throw summaryResult.getError();
      }

      logger.info("✅ Obstetric summary updated successfully:", summaryResult.data);

      runInAction(() => {
        this.populateSummaryFields(summaryResult);
        this.submitState = DataState.data(undefined);
        this.captureInitialValues();
      });

      toast.success("Obstetric summary saved successfully!");
      logger.info("=== ✅ submitForm completed successfully ===");

    } catch (error) {
      logger.error("❌ Failed to save obstetric summary:", error);
      runInAction(() => {
        this.submitState = DataState.init();
      });
      toast.error("Failed to save obstetric summary. Please try again.");
    }
  }

  resetInitialValues() {
    this.captureInitialValues();
  }
}
