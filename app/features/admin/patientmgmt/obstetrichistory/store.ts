// import { DataState } from "@/ui/utils/data-state";
// import { FieldState } from "@/ui/forms/field-state";
// import { FieldsController } from "@/ui/forms/fields-controller";
// import { makeAutoObservable, runInAction } from "mobx";
// import { toast } from "sonner";
// import { logger } from "@/core/utils/logger";
// import { Gender } from "@/domain/common/models/gender";
// import {
//   getObstetricSummary,
//   updateObstetricSummary,
//   getObstetricHistory,
//   createObstetricHistory
// } from "./services";

// // Import validators
// import {
//   buildGravidaValidator,
//   buildParaValidator,
//   buildTermBirthsValidator,
//   buildPretermBirthsValidator,
//   buildMiscarriagesValidator,
//   buildAbortionsValidator,
//   buildLivingChildrenValidator,
//   buildPregnancyNoValidator,
//   buildPregnancyYearValidator,
//   buildPregnancyOutcomeValidator,
//   buildGestationalAgeTextValidator,
//   buildDeliveryModeValidator,
//   buildBabyWeightValidator,
//   buildRisksValidator,
//   validateGTPALConsistency,
//   buildRemarksValidator,
// } from "@/domain/validation/obshistory-validation";


// export interface ObstetricHistoryRow {
//   pregnancyNo: FieldState<string>;
//   pregnancyYear: FieldState<string>;
//   pregnancyOutcome: FieldState<string>;
//   gestationalAge: FieldState<string>;
//   modeOfDelivery: FieldState<string>;
//   babyGender: FieldState<string>;
//   babyWeight: FieldState<string>;
//   risks: FieldState<string>;
//   remarks: FieldState<string>;
// }

// export class ObstetricHistoryStore {
//   form = new FieldsController();

//   // Main form fields with validators
//   gravida!: FieldState<string>;
//   para!: FieldState<string>;
//   totalTermBirths!: FieldState<string>;
//   totalPretermBirths!: FieldState<string>;
//   totalAbortions!: FieldState<string>;
//   totalLivingChildren!: FieldState<string>;
//   totalMiscarriages!: FieldState<string>;
//   ObstetricHistory: ObstetricHistoryRow[] = [];

//   // Modal fields
//   modalFields = {
//     pregnancyNo: null as FieldState<string> | null,
//     yearField: null as FieldState<Date | null> | null,
//     outcomeField: null as FieldState<string> | null,
//     gestationalAgeField: null as FieldState<string> | null,
//     deliveryModeField: null as FieldState<string> | null,
//     babyGenderField: null as FieldState<Gender | null> | null,
//     babyWeightField: null as FieldState<string> | null,
//     risksField: null as FieldState<string> | null,
//     remarksField: null as FieldState<string> | null,
//   };

//   // Data states
//   loadState: DataState<void> = DataState.init();
//   submitState: DataState<void> = DataState.init();
//   modalSaveState: DataState<void> = DataState.init();

//   private patientId: number | null = null;
//   private initialPregnancySummary: {
//     gravida: string;
//     para: string;
//     totalTermBirths: string;
//     totalPretermBirths: string;
//     totalMiscarriages: string;
//     totalAbortions: string;
//     totalLivingChildren: string;
//   } | null = null;
//   private initialExistingValues: any[] | null = null;

//   constructor() {
//     makeAutoObservable(this, {
//       loadState: true,
//       submitState: true,
//       modalSaveState: true,
//       form: false,
//     });
//     this.initFields();
//     this.initializeModalFields("");
//   }

//   private initFields() {
//     // Initialize with validators
//     this.gravida = this.form.field<string>("gravida", "", {
//       validator: buildGravidaValidator(false),
//     });
//     this.para = this.form.field<string>("para", "", {
//       validator: buildParaValidator(false),
//     });
//     this.totalTermBirths = this.form.field<string>("totalTermBirths", "", {
//       validator: buildTermBirthsValidator(false),
//     });
//     this.totalPretermBirths = this.form.field<string>("totalPretermBirths", "", {
//       validator: buildPretermBirthsValidator(false),
//     });
//     this.totalAbortions = this.form.field<string>("totalAbortions", "", {
//       validator: buildAbortionsValidator(false),
//     });
//     this.totalLivingChildren = this.form.field<string>("totalLivingChildren", "", {
//       validator: buildLivingChildrenValidator(false),
//     });
//     this.totalMiscarriages = this.form.field<string>("totalMiscarriages", "", {
//       validator: buildMiscarriagesValidator(false),
//     });
//   }

//   private formatPregnancyYear(date: Date | null): string | null {
//     if (!date) return null;
//     return date.toISOString().split('T')[0];
//   }

//   private formatPregnancyYearForDisplay(date: Date | null): string {
//     if (!date) return "";
//     return date.getFullYear().toString();
//   }

//   get hasUnsavedChanges(): boolean {
//     if (!this.initialPregnancySummary || !this.initialExistingValues) {
//       return false;
//     }
//     const pregnancySummaryChanged =
//       this.gravida.value !== this.initialPregnancySummary.gravida ||
//       this.para.value !== this.initialPregnancySummary.para ||
//       this.totalTermBirths.value !== this.initialPregnancySummary.totalTermBirths ||
//       this.totalPretermBirths.value !== this.initialPregnancySummary.totalPretermBirths ||
//       this.totalMiscarriages.value !== this.initialPregnancySummary.totalMiscarriages ||
//       this.totalAbortions.value !== this.initialPregnancySummary.totalAbortions ||
//       this.totalLivingChildren.value !== this.initialPregnancySummary.totalLivingChildren;

//     const existingChanged =
//       JSON.stringify(this.getExistingObstetricValues()) !==
//       JSON.stringify(this.initialExistingValues);

//     return pregnancySummaryChanged || existingChanged;
//   }

//   get hasUnsavedModalChanges(): boolean {
//     if (!this.modalFields.yearField) return false;
//     return (
//       this.modalFields.yearField.value !== null ||
//       (this.modalFields.outcomeField?.value ?? "") !== "" ||
//       (this.modalFields.gestationalAgeField?.value ?? "") !== "" ||
//       (this.modalFields.deliveryModeField?.value ?? "") !== "" ||
//       this.modalFields.babyGenderField?.value !== null ||
//       (this.modalFields.babyWeightField?.value ?? "") !== "" ||
//       (this.modalFields.risksField?.value ?? "") !== "" ||
//       (this.modalFields.remarksField?.value ?? "") !== ""
//     );
//   }

//   // Check if summary has any data
//   hasAnySummaryData(): boolean {
//     return !!(
//       this.gravida.value ||
//       this.para.value ||
//       this.totalTermBirths.value ||
//       this.totalPretermBirths.value ||
//       this.totalAbortions.value ||
//       this.totalLivingChildren.value ||
//       this.totalMiscarriages.value
//     );
//   }

//   // Check if modal has any data
//   hasAnyModalData(): boolean {
//     return !!(
//       this.modalFields.yearField?.value ||
//       this.modalFields.outcomeField?.value ||
//       this.modalFields.gestationalAgeField?.value ||
//       this.modalFields.deliveryModeField?.value ||
//       this.modalFields.babyGenderField?.value ||
//       this.modalFields.babyWeightField?.value ||
//       this.modalFields.risksField?.value ||
//       this.modalFields.remarksField?.value
//     );
//   }

//   // Validate GTPAL consistency
//   validateGTPAL(): string | null {
//     const g = Number(this.gravida.value) || 0;
//     const p = Number(this.para.value) || 0;
//     const t = Number(this.totalTermBirths.value) || 0;
//     const pt = Number(this.totalPretermBirths.value) || 0;
//     const a = Number(this.totalAbortions.value) || 0;
//     const m = Number(this.totalMiscarriages.value) || 0;
//     const l = Number(this.totalLivingChildren.value) || 0;
//     return validateGTPALConsistency(g, p, t, pt, a, m, l);
//   }

//   // Validate all summary fields
//   validateSummaryFields(): boolean {
//     let isValid = true;
//     // Validate individual fields
//     const fields = [
//       this.gravida,
//       this.para,
//       this.totalTermBirths,
//       this.totalPretermBirths,
//       this.totalAbortions,
//       this.totalLivingChildren,
//       this.totalMiscarriages,
//     ];
//     for (const field of fields) {
//       field.validate();
//       if (field.error) {
//         isValid = false;
//       }
//     }
//     // Validate GTPAL consistency
//     const consistencyError = this.validateGTPAL();
//     if (consistencyError) {
//       toast.warning(consistencyError);
//       // Don't block save, just warn
//     }
//     return isValid;
//   }

//   // Validate modal fields
//   validateModalFields(): boolean {
//     let isValid = true;
//     if (this.modalFields.yearField) {
//       this.modalFields.yearField.validate();
//       if (this.modalFields.yearField.error) isValid = false;
//     }
//     if (this.modalFields.outcomeField) {
//       this.modalFields.outcomeField.validate();
//       if (this.modalFields.outcomeField.error) isValid = false;
//     }
//     if (this.modalFields.gestationalAgeField) {
//       this.modalFields.gestationalAgeField.validate();
//       if (this.modalFields.gestationalAgeField.error) isValid = false;
//     }
//     if (this.modalFields.deliveryModeField) {
//       this.modalFields.deliveryModeField.validate();
//       if (this.modalFields.deliveryModeField.error) isValid = false;
//     }
//     if (this.modalFields.babyWeightField) {
//       this.modalFields.babyWeightField.validate();
//       if (this.modalFields.babyWeightField.error) isValid = false;
//     }
//     if (this.modalFields.risksField) {
//       this.modalFields.risksField.validate();
//       if (this.modalFields.risksField.error) isValid = false;
//     }
//     if (this.modalFields.remarksField) {
//       this.modalFields.remarksField.validate();
//       if (this.modalFields.remarksField.error) isValid = false;
//     }
//     return isValid;
//   }

//   // Initialize modal fields with validators
//   initializeModalFields(pregnancyNo: string) {
//     this.modalFields.pregnancyNo = this.form.field<string>("pregnancyNo", pregnancyNo, {
//       validator: buildPregnancyNoValidator(false),
//     });
//     this.modalFields.yearField = this.form.field<Date | null>("yearField", null, {
//       validator: buildPregnancyYearValidator(false),
//     });
//     this.modalFields.outcomeField = this.form.field<string>("outcomeField", "", {
//       validator: buildPregnancyOutcomeValidator(false),
//     });
//     this.modalFields.gestationalAgeField = this.form.field<string>("gestationalAgeField", "", {
//       validator: buildGestationalAgeTextValidator(false),
//     });
//     this.modalFields.deliveryModeField = this.form.field<string>("deliveryModeField", "", {
//       validator: buildDeliveryModeValidator(false),
//     });
//     this.modalFields.babyGenderField = this.form.field<Gender | null>("babyGenderField", null);
//     this.modalFields.babyWeightField = this.form.field<string>("babyWeightField", "", {
//       validator: buildBabyWeightValidator(false),
//     });
//     this.modalFields.risksField = this.form.field<string>("risksField", "", {
//       validator: buildRisksValidator(false),
//     });
//     this.modalFields.remarksField = this.form.field<string>("remarksField", "", {
//       validator: buildRemarksValidator(false),
//     });
//   }

//   resetModalFields() {
//     this.modalFields.pregnancyNo = null;
//     this.modalFields.yearField = null;
//     this.modalFields.outcomeField = null;
//     this.modalFields.gestationalAgeField = null;
//     this.modalFields.deliveryModeField = null;
//     this.modalFields.babyGenderField = null;
//     this.modalFields.babyWeightField = null;
//     this.modalFields.risksField = null;
//     this.modalFields.remarksField = null;
//   }

//   async saveModalData() {
//     if (this.patientId === null) {
//       toast.error("Patient ID is missing. Please reload.");
//       throw new Error("Patient ID is missing");
//     }

//     // Check if modal has any data
//     if (!this.hasAnyModalData()) {
//       toast.error("Please fill in at least one field before saving.");
//       throw new Error("No data to save");
//     }

//     // Validate before saving
//     if (!this.validateModalFields()) {
//       toast.error("Please fix validation errors before saving.");
//       throw new Error("Validation failed");
//     }

//     logger.info("=== 🚀 Creating obstetric history record ===");

//     runInAction(() => {
//       this.modalSaveState = DataState.loading();
//     });

//     try {
//       const historyPayload = {
//         patientId: this.patientId,
//         pregnancyNo: this.modalFields.pregnancyNo?.value ? Number(this.modalFields.pregnancyNo.value) : null,
//         pregnancyYear: this.formatPregnancyYear(this.modalFields.yearField?.value ?? null),
//         pregnancyOutcome: this.modalFields.outcomeField?.value ?? "",
//         gestationalAge: this.modalFields.gestationalAgeField?.value ?? "",
//         modeOfDelivery: this.modalFields.deliveryModeField?.value ?? "",
//         babyGender: this.modalFields.babyGenderField?.value?.value ?? "",
//         babyWeight: this.modalFields.babyWeightField?.value ?? "",
//         risks: this.modalFields.risksField?.value ?? "",
//         remarks: this.modalFields.remarksField?.value ?? "",
//       };

//       logger.info("📤 Sending payload:", historyPayload);

//       const result = await createObstetricHistory(this.patientId, historyPayload);

//       if (result.isData()) {
//         logger.info("✅ Obstetric history created:", result.data);

//         runInAction(() => {
//           this.ObstetricHistory.push({
//             pregnancyNo: this.form.field<string>("pregnancyNo", this.modalFields.pregnancyNo?.value ?? ""),
//             pregnancyYear: this.form.field<string>("pregnancyYear", this.formatPregnancyYearForDisplay(this.modalFields.yearField?.value ?? null)),
//             pregnancyOutcome: this.form.field<string>("pregnancyOutcome", this.modalFields.outcomeField?.value ?? ""),
//             gestationalAge: this.form.field<string>("gestationalAge", this.modalFields.gestationalAgeField?.value ?? ""),
//             modeOfDelivery: this.form.field<string>("modeOfDelivery", this.modalFields.deliveryModeField?.value ?? ""),
//             babyGender: this.form.field<string>("babyGender", this.modalFields.babyGenderField?.value?.value ?? ""),
//             babyWeight: this.form.field<string>("babyWeight", this.modalFields.babyWeightField?.value ?? ""),
//             risks: this.form.field<string>("risks", this.modalFields.risksField?.value ?? ""),
//             remarks: this.form.field<string>("remarks", this.modalFields.remarksField?.value ?? ""),
//           });

//           this.modalSaveState = DataState.data(undefined);
//           this.captureInitialValues();
//         });

//         this.resetModalFields();
//         toast.success("Obstetric history added successfully!");
//         return result.data;
//       } else {
//         logger.error("❌ Error:", result.error);
//         throw result.error;
//       }
//     } catch (error) {
//       logger.error("❌ Failed:", error);
//       runInAction(() => {
//         this.modalSaveState = DataState.error(error as any);
//       });
//       toast.error("Failed to add obstetric history.");
//       throw error;
//     }
//   }

//   private getExistingObstetricValues() {
//     return this.ObstetricHistory.map(row => ({
//       pregnancyNo: row.pregnancyNo.value,
//       pregnancyYear: row.pregnancyYear.value,
//       pregnancyOutcome: row.pregnancyOutcome.value,
//       gestationalAge: row.gestationalAge.value,
//       modeOfDelivery: row.modeOfDelivery.value,
//       babyGender: row.babyGender.value,
//       babyWeight: row.babyWeight.value,
//       risks: row.risks.value,
//       remarks: row.remarks.value,
//     }));
//   }

//   private captureInitialValues() {
//     this.initialPregnancySummary = {
//       gravida: this.gravida.value,
//       para: this.para.value,
//       totalTermBirths: this.totalTermBirths.value,
//       totalPretermBirths: this.totalPretermBirths.value,
//       totalMiscarriages: this.totalMiscarriages.value,
//       totalAbortions: this.totalAbortions.value,
//       totalLivingChildren: this.totalLivingChildren.value,
//     };
//     this.initialExistingValues = JSON.parse(JSON.stringify(this.getExistingObstetricValues()));
//   }

//   private populateSummaryFields(summary: any) {
//     this.gravida.value = summary.gravida != null ? String(summary.gravida) : "";
//     this.para.value = summary.para != null ? String(summary.para) : "";
//     this.totalTermBirths.value = summary.totalTermBirths != null ? String(summary.totalTermBirths) : "";
//     this.totalPretermBirths.value = summary.totalPretermBirths != null ? String(summary.totalPretermBirths) : "";
//     this.totalAbortions.value = summary.totalAbortions != null ? String(summary.totalAbortions) : "";
//     this.totalLivingChildren.value = summary.totalLivingChildren != null ? String(summary.totalLivingChildren) : "";
//     this.totalMiscarriages.value = summary.totalMiscarriages != null ? String(summary.totalMiscarriages) : "";
//   }

//   async loadObstetricHistory(patientId: number) {
//     this.patientId = patientId;
//     logger.info("=== 🚀 Loading obstetric history ===");

//     runInAction(() => {
//       this.loadState = DataState.loading();
//     });

//     try {
//       const summaryResult = await getObstetricSummary(patientId);
//       if (summaryResult.isData()) {
//         runInAction(() => {
//           this.populateSummaryFields(summaryResult.data);
//         });
//       } else {
//         throw summaryResult.error;
//       }

//       const historyResult = await getObstetricHistory(patientId);
//       if (historyResult.isData()) {
//         const historyItems = historyResult.data;
//         runInAction(() => {
//           if (historyItems.length > 0) {
//             this.ObstetricHistory = historyItems.map((item: any) => ({
//               pregnancyNo: this.form.field<string>("pregnancyNo", item.pregnancyNo != null ? String(item.pregnancyNo) : ""),
//               pregnancyYear: this.form.field<string>("pregnancyYear", item.pregnancyYear ?? ""),
//               pregnancyOutcome: this.form.field<string>("pregnancyOutcome", item.pregnancyOutcome ?? ""),
//               gestationalAge: this.form.field<string>("gestationalAge", item.gestationalAge ?? ""),
//               modeOfDelivery: this.form.field<string>("modeOfDelivery", item.modeOfDelivery ?? ""),
//               babyGender: this.form.field<string>("babyGender", item.babyGender ?? ""),
//               babyWeight: this.form.field<string>("babyWeight", item.babyWeight ?? ""),
//               risks: this.form.field<string>("risks", item.risks ?? ""),
//               remarks: this.form.field<string>("remarks", item.remarks ?? ""),
//             }));
//           } else {
//             this.ObstetricHistory = [];
//           }
          
//           // Set loaded state here - inside the runInAction
//           this.loadState = DataState.data(undefined);
//           this.captureInitialValues();
//         });
//       } else {
//         throw historyResult.error;
//       }
//     } catch (err: any) {
//       logger.error("❌ Failed:", err);
//       runInAction(() => {
//         this.loadState = DataState.error(err as any);
//       });
//       toast.error("Failed to load obstetric history.");
//     }
//   }

//   async submitForm() {
//     if (this.patientId === null) {
//       toast.error("Patient ID is missing.");
//       return;
//     }

//     // Check if summary has any data
//     if (!this.hasAnySummaryData()) {
//       toast.error("Please fill in at least one field before saving.");
//       return;
//     }

//     // Validate before submitting
//     if (!this.validateSummaryFields()) {
//       toast.error("Please fix validation errors before saving.");
//       return;
//     }

//     logger.info("=== 🚀 Submitting obstetric summary ===");

//     runInAction(() => {
//       this.submitState = DataState.loading();
//     });

//     try {
//       const summaryPayload = {
//         gravida: this.gravida.value ? Number(this.gravida.value) : null,
//         para: this.para.value ? Number(this.para.value) : null,
//         totalTermBirths: this.totalTermBirths.value ? Number(this.totalTermBirths.value) : null,
//         totalPretermBirths: this.totalPretermBirths.value ? Number(this.totalPretermBirths.value) : null,
//         totalAbortions: this.totalAbortions.value ? Number(this.totalAbortions.value) : null,
//         totalLivingChildren: this.totalLivingChildren.value ? Number(this.totalLivingChildren.value) : null,
//         totalMiscarriages: this.totalMiscarriages.value ? Number(this.totalMiscarriages.value) : null,
//       };

//       const summaryResult = await updateObstetricSummary(this.patientId, summaryPayload);

//       if (!summaryResult.isData()) {
//         throw summaryResult.getError();
//       }

//       runInAction(() => {
//         this.populateSummaryFields(summaryResult.data);
//         this.submitState = DataState.data(undefined);
//         this.captureInitialValues();
//       });

//       toast.success("Obstetric summary saved!");
//     } catch (error) {
//       logger.error("❌ Failed:", error);
//       runInAction(() => {
//         this.submitState = DataState.error(error as any);
//       });
//       toast.error("Failed to save obstetric summary.");
//     }
//   }

//   getExistingObstetricField(index: number, key: keyof ObstetricHistoryRow): FieldState<string> {
//     if (index >= 0 && index < this.ObstetricHistory.length) {
//       return this.ObstetricHistory[index][key] as FieldState<string>;
//     }
//     return this.form.field<string>("empty", "");
//   }

//   addObstetricRow() {
//     this.ObstetricHistory.push({
//       pregnancyNo: this.form.field<string>("pregnancyNo", ""),
//       pregnancyYear: this.form.field<string>("pregnancyYear", ""),
//       pregnancyOutcome: this.form.field<string>("pregnancyOutcome", ""),
//       gestationalAge: this.form.field<string>("gestationalAge", ""),
//       modeOfDelivery: this.form.field<string>("modeOfDelivery", ""),
//       babyGender: this.form.field<string>("babyGender", ""),
//       babyWeight: this.form.field<string>("babyWeight", ""),
//       risks: this.form.field<string>("risks", ""),
//       remarks: this.form.field<string>("remarks", ""),
//     });
//   }

//   removeExistingObstetricRow(index: number) {
//     if (this.ObstetricHistory.length > 1) {
//       this.ObstetricHistory.splice(index, 1);
//     } else {
//       toast.error("At least one row is required");
//     }
//   }

//   resetInitialValues() {
//     this.captureInitialValues();
//   }
// }


import { DataState } from "@/ui/utils/data-state";
import { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { makeAutoObservable, runInAction } from "mobx";
import { toast } from "sonner";
import { logger } from "@/core/utils/logger";
import { Gender } from "@/domain/common/models/gender";
import {
  getObstetricSummary,
  updateObstetricSummary,
  getObstetricHistory,
  createObstetricHistory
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

export class ObstetricHistoryStore {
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
      toast.warning(consistencyError);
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
  }

  async saveModalData() {
    if (this.patientId === null) {
      toast.error("Patient ID is missing. Please reload.");
      throw new Error("Patient ID is missing");
    }

    // Check if modal has any data
    if (!this.hasAnyModalData()) {
      toast.error("Please fill in at least one field before saving.");
      throw new Error("No data to save");
    }

    // Validate before saving
    if (!this.validateModalFields()) {
      toast.error("Please fix validation errors before saving.");
      throw new Error("Validation failed");
    }

    logger.info("=== 🚀 Creating obstetric history record ===");

    runInAction(() => {
      this.modalSaveState = DataState.loading();
    });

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
        toast.success("Obstetric history added successfully!");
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
      toast.error("Failed to add obstetric history.");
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
    logger.info("=== 🚀 Loading obstetric history ===");

    runInAction(() => {
      this.loadState = DataState.loading();
    });

    try {
      // Load summary - treat "not found" as empty data, not error
      const summaryResult = await getObstetricSummary(patientId);
      if (summaryResult.isData()) {
        runInAction(() => {
          this.populateSummaryFields(summaryResult.data);
        });
      } else {
        // No summary found - use empty defaults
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

      // Load history - treat "not found" as empty data, not error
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
          
          // Always set to loaded state - whether data exists or not
          this.loadState = DataState.data(undefined);
          this.captureInitialValues();
        });
      } else {
        // No history found - use empty array (not an error)
        logger.info("No history found, using empty array");
        runInAction(() => {
          this.ObstetricHistory = [];
          // Set to loaded state so empty message shows
          this.loadState = DataState.data(undefined);
          this.captureInitialValues();
        });
      }
    } catch (err: any) {
      // Only catch unexpected errors (network failures, server errors, etc.)
      logger.error("❌ Unexpected error loading obstetric history:", err);
      runInAction(() => {
        this.loadState = DataState.error(err as any);
      });
      toast.error("Failed to load obstetric history. Please try again.");
    }
  }

  async submitForm() {
    if (this.patientId === null) {
      toast.error("Patient ID is missing.");
      return;
    }

    // Check if summary has any data
    if (!this.hasAnySummaryData()) {
      toast.error("Please fill in at least one field before saving.");
      return;
    }

    // Validate before submitting
    if (!this.validateSummaryFields()) {
      toast.error("Please fix validation errors before saving.");
      return;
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

      toast.success("Obstetric summary saved!");
    } catch (error) {
      logger.error("❌ Failed:", error);
      runInAction(() => {
        this.submitState = DataState.error(error as any);
      });
      toast.error("Failed to save obstetric summary.");
    }
  }

  getExistingObstetricField(index: number, key: keyof ObstetricHistoryRow): FieldState<string> {
    if (index >= 0 && index < this.ObstetricHistory.length) {
      return this.ObstetricHistory[index][key] as FieldState<string>;
    }
    return this.form.field<string>("empty", "");
  }

  addObstetricRow() {
    this.ObstetricHistory.push({
      pregnancyNo: this.form.field<string>("pregnancyNo", ""),
      pregnancyYear: this.form.field<string>("pregnancyYear", ""),
      pregnancyOutcome: this.form.field<string>("pregnancyOutcome", ""),
      gestationalAge: this.form.field<string>("gestationalAge", ""),
      modeOfDelivery: this.form.field<string>("modeOfDelivery", ""),
      babyGender: this.form.field<string>("babyGender", ""),
      babyWeight: this.form.field<string>("babyWeight", ""),
      risks: this.form.field<string>("risks", ""),
      remarks: this.form.field<string>("remarks", ""),
    });
  }

  removeExistingObstetricRow(index: number) {
    if (this.ObstetricHistory.length > 1) {
      this.ObstetricHistory.splice(index, 1);
    } else {
      toast.error("At least one row is required");
    }
  }

  resetInitialValues() {
    this.captureInitialValues();
  }
}