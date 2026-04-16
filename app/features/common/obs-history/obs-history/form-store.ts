import { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { makeAutoObservable, runInAction, reaction, observable } from "mobx";
import { Gender } from "@/domain/common/models/gender";
import type { TFunction } from "i18next";
import { DataState } from "@/ui/utils/data-state";

import {
    buildPregnancyNoValidator,
    buildPregnancyYearValidator,
    buildGestationalAgeTextValidator,
    buildPregnancyOutcomeValidator,
    buildRisksValidator,
    buildRemarksValidator,
    buildNumberOfFetusValidator,
    buildOtherComplicationsValidator,
} from "@/domain/validation/obshistory-validation";
import type { FetusDetail, ObstetricHistoryRow, ModalFieldsState, RiskFieldState } from "./types";
import { buildHistoryPayload, buildUpdatedApiData, parseRowToFormValues } from "./converters";
import { validateObstetricHistoryModal } from "./validators";
import { buildBabyWeightValidator as buildWeightValidator, buildPlanOfManagementValidator, buildBabyWeightWarningValidator } from "@/domain/validation/obshistory-validation";

export class ObstetricHistoryFormStore {
    t: TFunction;
    form = new FieldsController();

    // Dynamic fetus details
    fetusDetails: FetusDetail[] = [];

    // Modal fields
    modalFields: ModalFieldsState = {
        pregnancyNo: null,
        yearField: null,
        conceptionMethodField: null,
        numberOfFetusField: null,
        outcomeField: null,
        gestationalAgeField: null,
        deliveryModeField: null,
        babyGenderField: null,
        babyWeightField: null,
        risksField: null,
        riskInputField: null,
        remarksField: null,
        planofmangementField: null,
        tearDetailsField: null,
    };

    modalSaveState: DataState<void> = DataState.init();

    // Risk Management
    selectedRisks: string[] = [];
    riskFields = observable.map<string, RiskFieldState>();

    fetusCountDisposer: (() => void) | null = null;

    constructor(t: TFunction) {
        this.t = t;
        makeAutoObservable(this, {
            form: false,
            modalSaveState: true,
        });
        this.initializeModalFields("");
    }

    getRiskField(risk: string) {
        if (!this.riskFields.has(risk)) {
            runInAction(() => {
                this.riskFields.set(risk, {
                    marked: new FieldState<string | null>("No"),
                    // complication: new FieldState<string>(""),
                    complication: new FieldState<string>("", { validator: buildOtherComplicationsValidator(false) }),
                    management: new FieldState<string>("", { validator: buildPlanOfManagementValidator(false) }),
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

    updateFetusDetails(count: number) {
        runInAction(() => {
            // Ensure count is non-negative
            const targetCount = Math.max(0, count);

            if (targetCount < this.fetusDetails.length) {
                this.fetusDetails = this.fetusDetails.slice(0, targetCount);
            } else if (targetCount > this.fetusDetails.length) {
                for (let i = this.fetusDetails.length; i < targetCount; i++) {
                    const outcome = this.form.field<string | null>(`fetus_${i}_outcome`, null, {
                        validator: buildPregnancyOutcomeValidator(true)
                    });
                    const deliveryMode = this.form.field<string | null>(`fetus_${i}_deliveryMode`, null);
                    const gender = this.form.field<Gender | null>(`fetus_${i}_gender`, null);
                    const weight = this.form.field<string>(`fetus_${i}_weight`, "", {
                        validator: buildWeightValidator(false),
                        warningValidator: buildBabyWeightWarningValidator()
                    });

                    // Trigger validation when values change
                    reaction(() => outcome.value, () => outcome.validate());
                    reaction(
                        () => outcome.value === "Termination",
                        () => {
                            deliveryMode.value = null;
                        }
                    );
                    reaction(() => deliveryMode.value, () => deliveryMode.validate());
                    reaction(() => gender.value, () => gender.validate());
                    reaction(() => weight.value, () => weight.validate());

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
            (this.modalFields.tearDetailsField?.value ?? null) !== null ||
            // Check fetus details
            this.fetusDetails.some(f =>
                f.outcome.value !== null ||
                f.deliveryMode.value !== null ||
                f.gender.value !== null ||
                f.weight.value !== ""
            )
        );
    }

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
            this.modalFields.planofmangementField?.value ||
            this.modalFields.tearDetailsField?.value
        );
    }

    validateModalFields(existingHistory: ObstetricHistoryRow[], editingIndex: number | null): boolean {
        return validateObstetricHistoryModal(
            this.t,
            this.modalFields,
            this.fetusDetails,
            this.riskFields,
            this.selectedRisks,
            existingHistory,
            editingIndex
        );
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
        this.modalFields.numberOfFetusField = this.form.field<string>("numberOfFetusField", "1", {
            validator: buildNumberOfFetusValidator(true),
        });
        this.modalFields.outcomeField = this.form.field<string | null>("outcomeField", null);
        this.modalFields.gestationalAgeField = this.form.field<string>("gestationalAgeField", "", {
            validator: buildGestationalAgeTextValidator(false),
        });
        this.modalFields.deliveryModeField = this.form.field<string | null>("deliveryModeField", null);
        this.modalFields.babyGenderField = this.form.field<Gender | null>("babyGenderField", null);
        this.modalFields.babyWeightField = this.form.field<string>("babyWeightField", "", {
            validator: buildWeightValidator(true),
            warningValidator: buildBabyWeightWarningValidator()
        });

        this.modalFields.risksField = this.form.field<string>("risksField", "", {
            validator: buildRisksValidator(false),
        });
        this.modalFields.riskInputField = this.form.field<string>("riskInputField", "", {
            validator: buildOtherComplicationsValidator(false),
        });
        this.modalFields.remarksField = this.form.field<string>("remarksField", "", {
            validator: buildRemarksValidator(false),
        });
        this.selectedRisks = [];
        this.riskFields.clear();
        this.modalFields.planofmangementField = this.form.field<string>("planofmangementField", "", {
            validator: buildPlanOfManagementValidator(false),
        });
        this.modalFields.tearDetailsField = this.form.field<string | null>("tearDetailsField", null);

        // Setup reaction for fetus count
        if (this.fetusCountDisposer) this.fetusCountDisposer();

        // Add immediate validation for baby weight
        reaction(() => this.modalFields.babyWeightField?.value, () => this.modalFields.babyWeightField?.validate());

        this.fetusCountDisposer = reaction(
            () => this.modalFields.numberOfFetusField?.value,
            (val) => {
                const count = parseInt(val || "0");
                this.updateFetusDetails(isNaN(count) ? 0 : count);
            },
            { fireImmediately: true }
        );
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
        this.modalFields.tearDetailsField = null;

        this.selectedRisks = [];
        this.riskFields.clear();
        this.modalSaveState = DataState.init();
    }

    loadFromRow(row: ObstetricHistoryRow) {
        runInAction(() => {
            const values = parseRowToFormValues(row);

            this.initializeModalFields(values.pregnancyNo);

            if (this.modalFields.pregnancyNo) this.modalFields.pregnancyNo.value = values.pregnancyNo;
            if (this.modalFields.yearField) this.modalFields.yearField.value = values.pregnancyYear;
            if (this.modalFields.outcomeField) this.modalFields.outcomeField.value = values.outcome;
            if (this.modalFields.gestationalAgeField) this.modalFields.gestationalAgeField.value = values.gestationalAge;
            if (this.modalFields.deliveryModeField) this.modalFields.deliveryModeField.value = values.deliveryMode;
            if (this.modalFields.babyGenderField) this.modalFields.babyGenderField.value = values.babyGender;
            if (this.modalFields.babyWeightField) this.modalFields.babyWeightField.value = values.babyWeight;
            if (this.modalFields.remarksField) this.modalFields.remarksField.value = values.remarks;
            if (this.modalFields.conceptionMethodField) this.modalFields.conceptionMethodField.value = values.conceptionMethod;
            if (this.modalFields.tearDetailsField) this.modalFields.tearDetailsField.value = values.tearDetails;

            // Risks
            if (this.modalFields.risksField) this.modalFields.risksField.value = values.risks;
            this.selectedRisks = values.selectedRisks;

            // Populate Risk details with correct isRisk status
            this.selectedRisks.forEach(risk => {
                const field = this.getRiskField(risk);
                // Use the isRisk status from API data if available, otherwise default to Yes
                const isMarkedAsRisk = values.riskMarkedStatus.has(risk)
                    ? values.riskMarkedStatus.get(risk)!
                    : true;
                field.marked.set(isMarkedAsRisk ? "Yes" : "No");

                if (values.riskPlans.has(risk)) {
                    field.management.set(values.riskPlans.get(risk)!);
                }
            });

            // Fetus Details
            if (this.modalFields.numberOfFetusField && values.numberOfFetuses) {
                this.modalFields.numberOfFetusField.value = values.numberOfFetuses;
            }

            // Wait for fetusDetails to be created, then populate them
            setTimeout(() => {
                runInAction(() => {
                    this.fetusDetails.forEach((f, i) => {
                        if (i < values.fetusDetails.length) {
                            const val = values.fetusDetails[i];
                            f.outcome.value = val.outcome;
                            f.deliveryMode.value = val.deliveryMode;
                            f.gender.value = val.gender;
                            f.weight.value = val.weight;
                        }
                    });
                });
            }, 0);

            this.modalSaveState = DataState.init();
        });
    }

    getPayload() {
        return buildHistoryPayload(
            this.modalFields,
            this.fetusDetails,
            this.selectedRisks,
            this.riskFields
        );
    }

    getUpdatedApiData(payload: any) {
        return buildUpdatedApiData(payload, this.fetusDetails);
    }
}
