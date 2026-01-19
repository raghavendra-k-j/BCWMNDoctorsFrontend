import { DataState } from "@/ui/utils/data-state";
import { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { makeAutoObservable, runInAction, reaction, observable } from "mobx";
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
  updateObstetricHistory,
} from "./services";
import { toAppError } from "@/core/error/app-error-factory";

// Import validators
import { CONCEPTION_METHOD_OPTIONS, PREGNANCY_OUTCOME_OPTIONS, MODE_OF_DELIVERY_OPTIONS } from "./config";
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
  buildGestationalAgeTextValidator,
  buildBabyWeightValidator,
  buildRisksValidator,
  validateGTPALConsistency,
  buildRemarksValidator,
  buildNumberOfFetusValidator,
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
  conceptionMethod: FieldState<string>;
  remarks: FieldState<string>;
  originalApiData?: any; // Store original API response for editing
}

export interface ObstetricHistoryStoreProps {
  t: TFunction;
}

interface FetusDetail {
  outcome: FieldState<string | null>;
  deliveryMode: FieldState<string | null>;
  gender: FieldState<Gender | null>;
  weight: FieldState<string>;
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
  totalEctopic!: FieldState<string>;
  ObstetricHistory: ObstetricHistoryRow[] = [];
  
  // Dynamic fetus details
  fetusDetails: FetusDetail[] = [];

  // Modal fields
  modalFields = {
    pregnancyNo: null as FieldState<string> | null,
    yearField: null as FieldState<Date | null> | null,
    conceptionMethodField: null as FieldState<string | null> | null,
    numberOfFetusField: null as FieldState<string> | null,
    outcomeField: null as FieldState<string | null> | null,
    gestationalAgeField: null as FieldState<string> | null,
    deliveryModeField: null as FieldState<string | null> | null,
    babyGenderField: null as FieldState<Gender | null> | null,
    babyWeightField: null as FieldState<string> | null,
    risksField: null as FieldState<string> | null,
    riskInputField: null as FieldState<string> | null,
    remarksField: null as FieldState<string> | null,
    planofmangementField: null as FieldState<string> | null,
  };

  // modal editing index (null = create mode)
  modalEditingIndex: number | null = null;

  // Data states
  loadState: DataState<void> = DataState.init();
  submitState: DataState<void> = DataState.init();
  modalSaveState: DataState<void> = DataState.init();

  // Edit state for summary section
  isEditingSummary = false;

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
    totalEctopic: string;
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

  // Risk Management
  selectedRisks: string[] = [];
  riskFields = observable.map<string, {
    marked: FieldState<string | null>;
    complication: FieldState<string>;
    management: FieldState<string>;
  }>();

  getRiskField(risk: string) {
    if (!this.riskFields.has(risk)) {
      runInAction(() => {
        this.riskFields.set(risk, {
          marked: new FieldState<string | null>("No"),
          complication: new FieldState<string>(""),
          management: new FieldState<string>(""),
        });
      });
    }
    return this.riskFields.get(risk)!;
  }

  addRisk(risk: string) {
    if (risk && !this.selectedRisks.includes(risk)) {
      runInAction(() => {
        this.selectedRisks.unshift(risk);
        // Ensure field exists and defaults to Yes so it gets saved
        this.getRiskField(risk).marked.set("Yes");
        this.updateRisksField();
      });
    }
  }

  removeRisk(risk: string) {
    runInAction(() => {
      this.selectedRisks = this.selectedRisks.filter(r => r !== risk);
      this.updateRisksField();
    });
  }

  toggleRisk(risk: string) {
    if (this.selectedRisks.includes(risk)) {
      this.removeRisk(risk);
    } else {
      this.addRisk(risk);
    }
  }

  private updateRisksField() {
    if (this.modalFields.risksField) {
      this.modalFields.risksField.value = this.selectedRisks.join(", ");
    }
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
    this.totalEctopic = this.form.field<string>("totalEctopic", "", {
      validator: buildMiscarriagesValidator(false), // Reuse miscarriages validator for now
    });
  }

  private formatPregnancyYear(date: Date | null): string | null {
    if (!date) return null;
    return date.getFullYear().toString();
  }

  private formatPregnancyYearForDisplay(date: Date | null): string {
    if (!date) return "";
    return date.getFullYear().toString();
  }

  fetusCountDisposer: (() => void) | null = null;

  updateFetusDetails(count: number) {
    runInAction(() => {
      // Ensure count is non-negative
      const targetCount = Math.max(0, count);
      
      if (targetCount < this.fetusDetails.length) {
        this.fetusDetails = this.fetusDetails.slice(0, targetCount);
      } else if (targetCount > this.fetusDetails.length) {
        for (let i = this.fetusDetails.length; i < targetCount; i++) {
          const outcome = this.form.field<string | null>(`fetus_${i}_outcome`, null);
          const deliveryMode = this.form.field<string | null>(`fetus_${i}_deliveryMode`, null);
          const gender = this.form.field<Gender | null>(`fetus_${i}_gender`, null);
          const weight = this.form.field<string>(`fetus_${i}_weight`, "", {
            validator: buildBabyWeightValidator(false)
          });

          // Clear validation errors when value changes
          reaction(() => outcome.value, (val) => { if (val) outcome.error = ""; });
          reaction(() => deliveryMode.value, (val) => { if (val) deliveryMode.error = ""; });
          reaction(() => gender.value, (val) => { if (val) gender.error = ""; });
          reaction(() => weight.value, (val) => { if (val) weight.error = ""; });

          this.fetusDetails.push({
            outcome,
            deliveryMode,
            gender,
            weight,
          });
        }
      }
    });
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
      this.totalLivingChildren.value !== this.initialPregnancySummary.totalLivingChildren ||
      this.totalEctopic.value !== this.initialPregnancySummary.totalEctopic;

    const existingChanged =
      JSON.stringify(this.getExistingObstetricValues()) !==
      JSON.stringify(this.initialExistingValues);

    return pregnancySummaryChanged || existingChanged;
  }

  get hasUnsavedModalChanges(): boolean {
    if (!this.modalFields.yearField) return false;
    return (
      this.modalFields.yearField.value !== null ||
      this.modalFields.conceptionMethodField?.value !== null ||
      (this.modalFields.numberOfFetusField?.value ?? "") !== "" ||
      this.modalFields.outcomeField?.value !== null ||
      (this.modalFields.gestationalAgeField?.value ?? "") !== "" ||
      this.modalFields.deliveryModeField?.value !== null ||
      this.modalFields.babyGenderField?.value !== null ||
      (this.modalFields.risksField?.value ?? "") !== "" ||
      (this.modalFields.remarksField?.value ?? "") !== "" ||
      (this.modalFields.planofmangementField?.value ?? "") !== "" ||
      // Check fetus details
      this.fetusDetails.some(f => 
        f.outcome.value !== null || 
        f.deliveryMode.value !== null ||
        f.gender.value !== null || 
        f.weight.value !== ""
      )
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
      this.totalMiscarriages.value ||
      this.totalEctopic.value
    );
  }

  // Check if modal has any data
  hasAnyModalData(): boolean {
    return !!(
      this.modalFields.yearField?.value ||
      this.modalFields.conceptionMethodField?.value ||
      this.modalFields.numberOfFetusField?.value ||
      this.modalFields.outcomeField?.value ||
      this.modalFields.gestationalAgeField?.value ||
      this.modalFields.deliveryModeField?.value ||
      this.modalFields.babyGenderField?.value ||
      this.modalFields.babyWeightField?.value ||
      this.modalFields.risksField?.value ||
      this.modalFields.remarksField?.value ||
      this.modalFields.planofmangementField?.value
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
      this.totalEctopic,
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
      toast.warning(this.t("validation.gtpal_warning", {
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

    // Chronological validation for pregnancy year
    if (isValid && this.modalFields.yearField && this.modalFields.yearField.value) {
      const currentYear = this.modalFields.yearField.value.getFullYear();
      const currentPregNo = Number(this.modalFields.pregnancyNo?.value);

      if (!isNaN(currentPregNo)) {
        for (let i = 0; i < this.ObstetricHistory.length; i++) {
          // Skip the row we are currently editing
          if (this.modalEditingIndex !== null && i === this.modalEditingIndex) continue;

          const row = this.ObstetricHistory[i];
          const rowYearStr = row.pregnancyYear.value;
          const rowPregNo = Number(row.pregnancyNo.value);

          if (rowYearStr && !isNaN(rowPregNo)) {
            let rowYear: number | null = null;
            
            if (/^\d{4}$/.test(rowYearStr)) {
              rowYear = Number(rowYearStr);
            } else {
              const parsedDate = new Date(rowYearStr);
              if (!isNaN(parsedDate.getTime())) {
                rowYear = parsedDate.getFullYear();
              }
            }

            if (rowYear !== null) {
              if (rowPregNo < currentPregNo && rowYear > currentYear) {
                const errorMsg = this.t("validation.year_before_previous", {
                  ns: obstetricHistoryNamespace,
                  prevNo: rowPregNo,
                  prevYear: rowYear
                });
                this.modalFields.yearField.error = errorMsg;
                toast.error(errorMsg);
                isValid = false;
                break;
              }
              
              if (rowPregNo > currentPregNo && rowYear < currentYear) {
                const errorMsg = this.t("validation.year_after_subsequent", {
                  ns: obstetricHistoryNamespace,
                  nextNo: rowPregNo,
                  nextYear: rowYear
                });
                this.modalFields.yearField.error = errorMsg;
                toast.error(errorMsg);
                isValid = false;
                break;
              }
            }
          }
        }
      }
    }


    // Validate fetus details if numberOfFetus is specified
    if (this.modalFields.numberOfFetusField) {
      const numberOfFetuses = parseInt(this.modalFields.numberOfFetusField.value || "0");
      
      if (numberOfFetuses > 0) {
        let hasMissingFields = false;
        
        // Validate that we have the correct number of fetus details
        for (let i = 0; i < numberOfFetuses; i++) {
          const fetus = this.fetusDetails[i];
          
          if (!fetus) {
            hasMissingFields = true;
            isValid = false;
            continue;
          }

          // Validate outcome
          if (!fetus.outcome.value || fetus.outcome.value === "") {
            fetus.outcome.error = `Outcome is required`;
            hasMissingFields = true;
            isValid = false;
          }

          // Validate delivery mode
          if (!fetus.deliveryMode.value || fetus.deliveryMode.value === "") {
            fetus.deliveryMode.error = `Delivery mode is required`;
            hasMissingFields = true;
            isValid = false;
          }

          // Validate gender
          if (!fetus.gender.value) {
            fetus.gender.error = `Gender is required`;
            hasMissingFields = true;
            isValid = false;
          }

          // Validate weight
          if (!fetus.weight.value || fetus.weight.value === "") {
            fetus.weight.error = `Birth weight is required`;
            hasMissingFields = true;
            isValid = false;
          }
        }

        // Show simple toast message if validation failed
        if (hasMissingFields) {
          toast.error("Validation Failed", {
            description: "Please complete all required fetus details fields",
          });
        }
      }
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
    this.modalFields.conceptionMethodField = this.form.field<string | null>("conceptionMethodField", null);
    this.modalFields.numberOfFetusField = this.form.field<string>("numberOfFetusField", "", {
      validator: buildNumberOfFetusValidator(false),
    });
    this.modalFields.outcomeField = this.form.field<string | null>("outcomeField", null);
    this.modalFields.gestationalAgeField = this.form.field<string>("gestationalAgeField", "", {
      validator: buildGestationalAgeTextValidator(false),
    });
    this.modalFields.deliveryModeField = this.form.field<string | null>("deliveryModeField", null);
    this.modalFields.babyGenderField = this.form.field<Gender | null>("babyGenderField", null);
    this.modalFields.babyWeightField = this.form.field<string>("babyWeightField", "", {
      validator: buildBabyWeightValidator(false),
    });
    this.modalFields.risksField = this.form.field<string>("risksField", "", {
      validator: buildRisksValidator(false),
    });
    this.modalFields.riskInputField = this.form.field<string>("riskInputField", "");
    this.modalFields.remarksField = this.form.field<string>("remarksField", "", {
      validator: buildRemarksValidator(false),
    });
    this.selectedRisks = [];
    this.riskFields.clear();
    this.modalFields.planofmangementField = this.form.field<string>("planofmangementField", "");

    // Setup reaction for fetus count
    if (this.fetusCountDisposer) this.fetusCountDisposer();
    this.fetusCountDisposer = reaction(
      () => this.modalFields.numberOfFetusField?.value,
      (val) => {
        const count = parseInt(val || "0");
        this.updateFetusDetails(isNaN(count) ? 0 : count);
      },
      { fireImmediately: true }
    );
  }

  openModalForEdit(index: number) {
    if (index < 0 || index >= this.ObstetricHistory.length) {
      this.modalEditingIndex = null;
      return;
    }
    
    const row = this.ObstetricHistory[index];
    
    runInAction(() => {
      const pregnancyNo = row.pregnancyNo.value ?? "";
      this.initializeModalFields(pregnancyNo);
      
      if (this.modalFields.pregnancyNo) {
        this.modalFields.pregnancyNo.value = pregnancyNo;
      }
      
      if (this.modalFields.yearField) {
        const yearVal = row.pregnancyYear.value;
        let parsed: Date | null = null;
        if (yearVal) {
          const maybeIso = new Date(yearVal);
          if (!isNaN(maybeIso.getTime())) {
            parsed = maybeIso;
          } else if (/^\d{4}$/.test(yearVal)) {
            parsed = new Date(Number(yearVal), 0, 1);
          }
        }
        this.modalFields.yearField.value = parsed;
      }
      
      if (this.modalFields.outcomeField) {
        this.modalFields.outcomeField.value = row.pregnancyOutcome.value ?? "";
      }
      if (this.modalFields.gestationalAgeField) {
        this.modalFields.gestationalAgeField.value = row.gestationalAge.value ?? "";
      }
      if (this.modalFields.deliveryModeField) {
        this.modalFields.deliveryModeField.value = row.modeOfDelivery.value ?? "";
      }
      
      if (this.modalFields.babyGenderField) {
        const genderValue = row.babyGender.value;
        if (genderValue) {
          const match = Gender.values.find((g: Gender) => {
            const matches = 
              g.value === genderValue || 
              g.label === genderValue ||
              g.value?.toLowerCase() === genderValue?.toLowerCase() ||
              g.label?.toLowerCase() === genderValue?.toLowerCase();
            return matches;
          });
          this.modalFields.babyGenderField.value = match ?? null;
        } else {
          this.modalFields.babyGenderField.value = null;
        }
      }
      
      if (this.modalFields.babyWeightField) {
        this.modalFields.babyWeightField.value = row.babyWeight.value ?? "";
      }
      if (this.modalFields.risksField) {
        const risksVal = row.risks.value ?? "";
        this.modalFields.risksField.value = risksVal;
        this.selectedRisks = risksVal.split(',').map(s => s.trim()).filter(s => s.length > 0);
        
        // If we have original API data, use it to populate risk details with plan of management
        if (row.originalApiData?.risks && Array.isArray(row.originalApiData.risks)) {
          row.originalApiData.risks.forEach((r: any) => {
            const riskName = r.complication;
            if (riskName) {
              const riskField = this.getRiskField(riskName);
              riskField.marked.set("Yes");
              
              if (r.planOfmanagement) {
                riskField.management.set(r.planOfmanagement);
              } else if (row.originalApiData?.remarks) {
                // Fallback: Try to extract plan from remarks for legacy data
                const originalRemarks = row.originalApiData.remarks;
                const escapedRiskName = riskName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                const regex = new RegExp(`${escapedRiskName}\\s*\\(Plan:\\s*([^)]+)\\)`, 'i');
                const match = originalRemarks.match(regex);
                if (match && match[1]) {
                  riskField.management.set(match[1].trim());
                }
              }
            }
          });
        } else {
          // Fallback: just mark the risks as selected
          this.selectedRisks.forEach(risk => {
            this.getRiskField(risk).marked.set("Yes");
          });
        }
      }
      
      if (this.modalFields.remarksField) {
        this.modalFields.remarksField.value = row.remarks.value ?? "";
      }

      // Populate conception method
      if (this.modalFields.conceptionMethodField) {
        this.modalFields.conceptionMethodField.value = row.conceptionMethod.value ?? "";
      }

      // Use original API data if available for fetus details
      let fetusCount = 0;
      let fetusDetailsFromApi: any[] = [];

      if (row.originalApiData?.fetusDetails && Array.isArray(row.originalApiData.fetusDetails)) {
        // Use structured data from API
        fetusDetailsFromApi = row.originalApiData.fetusDetails;
        fetusCount = fetusDetailsFromApi.length;
      } else {
        // Fallback: Parse from comma-separated strings
        const outcomes = (row.pregnancyOutcome.value || "").split(",").map(s => s.trim()).filter(s => s);
        const deliveryModes = (row.modeOfDelivery.value || "").split(",").map(s => s.trim()).filter(s => s);
        const weights = (row.babyWeight.value || "").split(",").map(s => s.trim()).filter(s => s);
        const genderStrs = (row.babyGender.value || "").split(",").map(s => s.trim()).filter(s => s);
        
        fetusCount = Math.max(outcomes.length, deliveryModes.length, weights.length, genderStrs.length);
        
        // Build fetus details from parsed data
        for (let i = 0; i < fetusCount; i++) {
          fetusDetailsFromApi.push({
            outCome: outcomes[i] || "",
            deliveryMode: deliveryModes[i] || "",
            gender: genderStrs[i] || "",
            weight: weights[i] || ""
          });
        }
      }
      
      // Set the number of fetus field - this will trigger updateFetusDetails via reaction
      if (this.modalFields.numberOfFetusField && fetusCount > 0) {
        this.modalFields.numberOfFetusField.value = String(fetusCount);
      }

      // Wait for fetusDetails to be created, then populate them
      setTimeout(() => {
        runInAction(() => {
          this.fetusDetails.forEach((f, i) => {
            if (i < fetusDetailsFromApi.length) {
              const fetusData = fetusDetailsFromApi[i];
              
              // Handle Outcome (Case Insensitive Match)
              const outcomeVal = fetusData.outCome || "";
              if (outcomeVal) {
                const match = PREGNANCY_OUTCOME_OPTIONS.find(
                  (opt: string) => opt.toLowerCase() === outcomeVal.toLowerCase()
                );
                f.outcome.value = match || outcomeVal; // Fallback to original if no match found
              } else {
                f.outcome.value = "";
              }

              // Handle Delivery Mode (Case Insensitive Match)
              const deliveryVal = fetusData.deliveryMode || "";
              if (deliveryVal) {
                const match = MODE_OF_DELIVERY_OPTIONS.find(
                  (opt: string) => opt.toLowerCase() === deliveryVal.toLowerCase()
                );
                f.deliveryMode.value = match || deliveryVal;
              } else {
                f.deliveryMode.value = "";
              }

              f.weight.value = String(fetusData.weight || "");
              
              // Handle gender
              const gVal = fetusData.gender;
              if (gVal) {
                const match = Gender.values.find((g: Gender) => 
                  g.value === gVal || 
                  g.label === gVal || 
                  g.value?.toLowerCase() === gVal?.toLowerCase() ||
                  g.label?.toLowerCase() === gVal?.toLowerCase()
                );
                f.gender.value = match ?? null;
              }
            }
          });
        });
      }, 0);

      this.modalEditingIndex = index;
      this.modalSaveState = DataState.init();
    });
  }

  resetModalFields() {
    this.modalFields.pregnancyNo = null;
    this.modalFields.yearField = null;
    this.modalFields.conceptionMethodField = null;
    this.modalFields.numberOfFetusField = null;
    this.modalFields.outcomeField = null;
    this.modalFields.gestationalAgeField = null;
    this.modalFields.deliveryModeField = null;
    this.modalFields.babyGenderField = null;
    this.modalFields.babyWeightField = null;
    this.modalFields.risksField = null;
    this.modalFields.riskInputField = null;
    this.modalFields.remarksField = null;
    this.modalFields.planofmangementField = null;
    
    this.fetusDetails = [];
    if (this.fetusCountDisposer) {
      this.fetusCountDisposer();
      this.fetusCountDisposer = null;
    }
    this.modalFields.risksField = null;
    this.modalFields.riskInputField = null;
    this.modalFields.remarksField = null;
    this.modalFields.planofmangementField = null;
    
    this.selectedRisks = [];
    this.riskFields.clear();
    this.modalEditingIndex = null;
    this.modalSaveState = DataState.init();
  }

  async saveModalData() {
    if (this.patientId === null) {
      toast.error(this.t("errors.missing_patient_id", { ns: obstetricHistoryNamespace }));
      throw new Error("Patient ID is missing");
    }

    if (!this.hasAnyModalData()) {
      toast.error(this.t("validation.at_least_one_field", { ns: obstetricHistoryNamespace }));
      throw new Error("No data to save");
    }

    if (!this.validateModalFields()) {
      throw new Error("Validation failed");
    }

    runInAction(() => {
      this.modalSaveState = DataState.loading();
    });

    try {
      // Construct structured risks array
      const structuredRisks = this.selectedRisks
        .filter(risk => this.riskFields.get(risk)?.marked.value === "Yes")
        .map(risk => {
           const field = this.riskFields.get(risk)!;
           return {
             complication: risk,
             isRisk: true,
             planOfmanagement: field.management.value || ""
           };
        });

      const historyPayload = {
        pregnancyNo: this.modalFields.pregnancyNo?.value ? Number(this.modalFields.pregnancyNo.value) : null,
        pregnancyYear: this.formatPregnancyYear(this.modalFields.yearField?.value ?? null),
        pregnancyOutcome: this.fetusDetails.map(f => f.outcome.value || "").join(", "),
        gestationalAge: this.modalFields.gestationalAgeField?.value ?? "",
        modeOfDelivery: this.fetusDetails.map(f => f.deliveryMode.value || "").join(", "),
        babyGender: this.fetusDetails.map(f => f.gender.value?.value || "").join(", "),
        babyWeight: this.fetusDetails.map(f => f.weight.value || "").join(", "),
        risks: structuredRisks,
        conceptionMethod: this.modalFields.conceptionMethodField?.value ?? "",
        remarks: this.modalFields.remarksField?.value || "",
      };

      logger.info("Sending payload:", historyPayload);

      if (this.modalEditingIndex !== null) {
        logger.info("===  Updating obstetric history record ===");
        
        const pregnancyNo = Number(this.modalFields.pregnancyNo?.value);
        
        if (!pregnancyNo) {
          throw new Error("Pregnancy number is required for update");
        }

        const result = await updateObstetricHistory(
          this.patientId,
          pregnancyNo,
          historyPayload
        );

        if (result.isData()) {
          logger.info(" Obstetric history updated:", result.data);

          runInAction(() => {
            const idx = this.modalEditingIndex!;
            const row = this.ObstetricHistory[idx];
            
            row.pregnancyNo.value = this.modalFields.pregnancyNo?.value ?? row.pregnancyNo.value;
            row.pregnancyYear.value = this.formatPregnancyYearForDisplay(this.modalFields.yearField?.value ?? null);
            row.pregnancyOutcome.value = historyPayload.pregnancyOutcome;
            row.gestationalAge.value = this.modalFields.gestationalAgeField?.value ?? "";
            row.modeOfDelivery.value = this.modalFields.deliveryModeField?.value ?? "";
            row.babyGender.value = historyPayload.babyGender;
            row.babyWeight.value = historyPayload.babyWeight;
            row.risks.value = this.modalFields.risksField?.value ?? "";
            row.conceptionMethod.value = this.modalFields.conceptionMethodField?.value ?? "";
            row.remarks.value = this.modalFields.remarksField?.value ?? "";

            this.modalSaveState = DataState.data(undefined);
            this.captureInitialValues();
          });

          this.resetModalFields();
          this.modalEditingIndex = null;
          toast.success(this.t("success.history_updated", { ns: obstetricHistoryNamespace }));
          return result.data;
        } else {
          logger.error(" Error:", result.error);
          throw result.error;
        }
      } else {
        logger.info("=== Creating obstetric history record ===");

        const result = await createObstetricHistory(this.patientId, historyPayload);

        if (result.isData()) {
          logger.info("Obstetric history created:", result.data);

          runInAction(() => {
            this.ObstetricHistory.push({
              pregnancyNo: this.form.field<string>("pregnancyNo", this.modalFields.pregnancyNo?.value ?? ""),
              pregnancyYear: this.form.field<string>("pregnancyYear", this.formatPregnancyYearForDisplay(this.modalFields.yearField?.value ?? null)),
              pregnancyOutcome: this.form.field<string>("pregnancyOutcome", historyPayload.pregnancyOutcome),
              gestationalAge: this.form.field<string>("gestationalAge", this.modalFields.gestationalAgeField?.value ?? ""),
              modeOfDelivery: this.form.field<string>("modeOfDelivery", this.modalFields.deliveryModeField?.value ?? ""),
              babyGender: this.form.field<string>("babyGender", historyPayload.babyGender),
              babyWeight: this.form.field<string>("babyWeight", historyPayload.babyWeight),
              risks: this.form.field<string>("risks", this.modalFields.risksField?.value ?? ""),
              conceptionMethod: this.form.field<string>("conceptionMethod", this.modalFields.conceptionMethodField?.value ?? ""),
              remarks: this.form.field<string>("remarks", this.modalFields.remarksField?.value ?? ""),
            });

            this.modalSaveState = DataState.data(undefined);
            this.captureInitialValues();
          });

          this.resetModalFields();
          toast.success(this.t("success.history_added", { ns: obstetricHistoryNamespace }));
          return result.data;
        } else {
          logger.error(" Error:", result.error);
          throw result.error;
        }
      }
    } catch (error) {
      logger.error("Failed:", error);
      runInAction(() => {
        this.modalSaveState = DataState.error(toAppError(error));
      });
      toast.error(this.t("errors.save_failed", { ns: obstetricHistoryNamespace }));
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
      totalEctopic: this.totalEctopic.value,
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
    this.totalEctopic.value = summary.ectopic != null ? String(summary.ectopic) : "";

    this.hasSummaryData = !!(
      summary.gravida || summary.para || summary.totalTermBirths || 
      summary.totalPretermBirths || summary.totalAbortions || 
      summary.totalLivingChildren || summary.totalMiscarriages || summary.ectopic
    );
    
    // Set initial edit state based on whether summary has data
    this.isEditingSummary = !this.hasSummaryData;
  }

  async loadObstetricHistory(patientId: number) {
    this.patientId = patientId;
    logger.info("===  Loading obstetric history ===");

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
            ectopic: null,
          });
        });
      }

      const historyResult = await getObstetricHistory(patientId);
      if (historyResult.isData()) {
        const historyItems = historyResult.data || [];
        runInAction(() => {
          if (historyItems.length > 0) {
            this.ObstetricHistory = historyItems.map((item: any) => {
              // Handle risks - could be array or string
              let risksStr = "";
              let riskDetailsForRemarks: string[] = [];
              
              if (Array.isArray(item.risks)) {
                risksStr = item.risks.map((r: any) => r.complication || r).join(", ");
                
                // Extract plan of management from risks array
                item.risks.forEach((r: any) => {
                  if (r.planOfmanagement && r.planOfmanagement.trim()) {
                    riskDetailsForRemarks.push(`${r.complication} (Plan: ${r.planOfmanagement})`);
                  }
                });
              } else {
                risksStr = item.risks ?? "";
              }

              // Handle fetus details - could be array or comma-separated strings
              let outcomeStr = "";
              let deliveryModeStr = "";
              let genderStr = "";
              let weightStr = "";

              if (Array.isArray(item.fetusDetails)) {
                outcomeStr = item.fetusDetails.map((f: any) => f.outCome || "").join(", ");
                deliveryModeStr = item.fetusDetails.map((f: any) => f.deliveryMode || "").join(", ");
                genderStr = item.fetusDetails.map((f: any) => f.gender || "").join(", ");
                weightStr = item.fetusDetails.map((f: any) => f.weight || "").join(", ");
              } else {
                // Fallback to flat fields if backend returns old format
                outcomeStr = item.pregnancyOutcome ?? "";
                deliveryModeStr = item.modeOfDelivery ?? "";
                genderStr = item.babyGender ?? "";
                weightStr = item.babyWeight ?? "";
              }

              // Clean up remarks - extract only the user-entered remarks, not the auto-generated risk details
              let cleanRemarks = item.remarks ?? "";
              if (cleanRemarks) {
                // Remove auto-generated risk details from remarks
                const parts = cleanRemarks.split("; ");
                cleanRemarks = parts.filter((part: string) => {
                  // Keep only parts that don't match the pattern "RiskName (Plan: ...)"
                  return !part.includes("(Plan:") || !item.risks?.some((r: any) => part.startsWith(r.complication));
                }).join("; ");
              }

              return {
                pregnancyNo: this.form.field<string>("pregnancyNo", item.pregnancyNo != null ? String(item.pregnancyNo) : ""),
                pregnancyYear: this.form.field<string>("pregnancyYear", item.pregnancyYear ?? ""),
                pregnancyOutcome: this.form.field<string>("pregnancyOutcome", outcomeStr),
                gestationalAge: this.form.field<string>("gestationalAge", item.gestationalAge ?? ""),
                modeOfDelivery: this.form.field<string>("modeOfDelivery", deliveryModeStr),
                babyGender: this.form.field<string>("babyGender", genderStr),
                babyWeight: this.form.field<string>("babyWeight", weightStr),
                risks: this.form.field<string>("risks", risksStr),
                conceptionMethod: this.form.field<string>("conceptionMethod", item.conceptionMode || item.conceptionMethod || ""),
                remarks: this.form.field<string>("remarks", cleanRemarks),
                originalApiData: item, // Store original API data for editing
              };
            });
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
      runInAction(() => {
        this.loadState = DataState.error(toAppError(err));
      });
      toast.error(this.t("status.load_error", { ns: obstetricHistoryNamespace }));
    }
  }

  async submitForm(): Promise<boolean> {
    if (this.patientId === null) {
      toast.error(this.t("errors.missing_patient_id", { ns: obstetricHistoryNamespace }));
      return false;
    }

    if (!this.hasAnySummaryData()) {
      toast.error(this.t("validation.at_least_one_field", { ns: obstetricHistoryNamespace }));
      return false;
    }

    if (!this.validateSummaryFields()) {
      toast.error(this.t("validation.fix_errors", { ns: obstetricHistoryNamespace }));
      return false;
    }

    logger.info("===  Submitting obstetric summary ===");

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
        ectopic: this.totalEctopic.value ? Number(this.totalEctopic.value) : null,
      };

      let summaryResult;
      
      // If no summary data exists, create new summary, otherwise update
      if (!this.hasSummaryData) {
        logger.info(" Creating new obstetric summary");
        summaryResult = await createObstetricSummary(this.patientId, summaryPayload);
      } else {
        logger.info("Updating existing obstetric summary");
        summaryResult = await updateObstetricSummary(this.patientId, summaryPayload);
      }

      if (!summaryResult.isData()) {
        throw summaryResult.getError();
      }

      runInAction(() => {
        this.populateSummaryFields(summaryResult.data);
        this.submitState = DataState.data(undefined);
        this.captureInitialValues();
      });

      toast.success(this.t("success.summary_saved", { ns: obstetricHistoryNamespace }));
      return true;
    } catch (error) {
      logger.error(" Failed:", error);
      runInAction(() => {
        this.submitState = DataState.error(toAppError(error));
      });
      toast.error(this.t("errors.save_failed", { ns: obstetricHistoryNamespace }));
      return false;
    }
  }

  deleteObstetricHistoryRow(index: number) {
    if (index < 0 || index >= this.ObstetricHistory.length) {
      toast.error(this.t("errors.invalid_index", { ns: obstetricHistoryNamespace }));
      return;
    }

    runInAction(() => {
      this.ObstetricHistory.splice(index, 1);
      this.captureInitialValues();
    });

    toast.success(this.t("success.history_deleted", { ns: obstetricHistoryNamespace }));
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
        this.totalEctopic.value = this.initialPregnancySummary.totalEctopic;
      } else {
        this.gravida.value = "";
        this.para.value = "";
        this.totalTermBirths.value = "";
        this.totalPretermBirths.value = "";
        this.totalAbortions.value = "";
        this.totalLivingChildren.value = "";
        this.totalMiscarriages.value = "";
        this.totalEctopic.value = "";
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
          conceptionMethod: this.form.field<string>("conceptionMethod", item.conceptionMethod ?? ""),
          remarks: this.form.field<string>("remarks", item.remarks ?? ""),
          originalApiData: item.originalApiData, // Preserve original API data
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