import { DataState } from "@/ui/utils/data-state";
import { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { makeAutoObservable, runInAction } from "mobx";
import { errorToast, successToast, toast, warningToast, validationErrorToast } from "@/ui/components/toast";
import { logger } from "@/core/utils/logger";
import type { TFunction } from "i18next";
import { obstetricHistoryNamespace } from "@/i18n/namespaces";
import {
    getObstetricSummary,
    updateObstetricSummary,
    createObstetricSummary,
} from "../api/services/services";
import { toAppError } from "@/core/error/app-error-factory";
import { ObsSummaryFieldNames } from "./constants";
import type { ObstetricSummaryResponse } from "../api/model/model";
import { createSummaryPayload, mapResponseToFormValues } from "./converters";

// Import validators
import {
    buildGravidaValidator,
    buildParaValidator,
    buildTermBirthsValidator,
    buildPretermBirthsValidator,
    buildAbortionsValidator,
    buildLivingChildrenValidator,
    buildMiscarriagesValidator,
    buildEctopicValidator,
    validateGTPALConsistency,
    buildHighNumberWarningValidator,
} from "@/domain/validation/obshistory-validation";

export interface ObsSummaryStoreProps {
    t: TFunction;
}

export class ObsSummaryStore {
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

    // Data states
    loadState: DataState<void> = DataState.init();
    submitState: DataState<void> = DataState.init();

    // Edit state for summary section
    isEditingSummary = false;

    public patientId: string | null = null;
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

    hasSummaryData = false;

    constructor({ t }: ObsSummaryStoreProps) {
        this.t = t;

        makeAutoObservable(this, {
            loadState: true,
            submitState: true,
            form: false,
        });

        this.initFields();
    }

    private initFields() {
        // Initialize with validators
        this.gravida = this.form.field<string>(ObsSummaryFieldNames.GRAVIDA, "", {
            validator: buildGravidaValidator(false),
            warningValidator: buildHighNumberWarningValidator("Gravida"),
        });
        this.para = this.form.field<string>(ObsSummaryFieldNames.PARA, "", {
            validator: buildParaValidator(false),
            warningValidator: buildHighNumberWarningValidator("Para"),
        });
        this.totalTermBirths = this.form.field<string>(ObsSummaryFieldNames.TOTAL_TERM_BIRTHS, "", {
            validator: buildTermBirthsValidator(false),
        });
        this.totalPretermBirths = this.form.field<string>(ObsSummaryFieldNames.TOTAL_PRETERM_BIRTHS, "", {
            validator: buildPretermBirthsValidator(false),
        });
        this.totalAbortions = this.form.field<string>(ObsSummaryFieldNames.TOTAL_ABORTIONS, "", {
            validator: buildAbortionsValidator(false),
            warningValidator: buildHighNumberWarningValidator("Abortions"),
        });
        this.totalLivingChildren = this.form.field<string>(ObsSummaryFieldNames.TOTAL_LIVING_CHILDREN, "", {
            validator: buildLivingChildrenValidator(false),
            warningValidator: buildHighNumberWarningValidator("Living children"),
        });
        this.totalMiscarriages = this.form.field<string>(ObsSummaryFieldNames.TOTAL_MISCARRIAGES, "", {
            validator: buildMiscarriagesValidator(false),
            warningValidator: buildHighNumberWarningValidator("Miscarriages"),
        });
        this.totalEctopic = this.form.field<string>(ObsSummaryFieldNames.TOTAL_ECTOPIC, "", {
            validator: buildEctopicValidator(false),
            warningValidator: buildHighNumberWarningValidator("Ectopic"),
        });
    }

    get hasUnsavedChanges(): boolean {
        if (!this.initialPregnancySummary) {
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

        return pregnancySummaryChanged;
    }
    // Check if summary has any data
    hasAnySummaryData(): boolean {
        return (
            this.gravida.value.trim() !== "" ||
            this.para.value.trim() !== "" ||
            this.totalTermBirths.value.trim() !== "" ||
            this.totalPretermBirths.value.trim() !== "" ||
            this.totalAbortions.value.trim() !== "" ||
            this.totalLivingChildren.value.trim() !== "" ||
            this.totalMiscarriages.value.trim() !== "" ||
            this.totalEctopic.value.trim() !== ""
        );
    }

    // Validate GTPAL consistency
    validateGTPAL(): string | null {
        const g = Number(this.gravida.value);
        const p = Number(this.para.value);
        const t = Number(this.totalTermBirths.value);
        const pt = Number(this.totalPretermBirths.value);
        const a = Number(this.totalAbortions.value);
        const m = Number(this.totalMiscarriages.value);
        const l = Number(this.totalLivingChildren.value);
        return validateGTPALConsistency(g, p, t, pt, a, m, l);
    }

    // Validate all summary fields
    validateSummaryFields(): boolean {
        let isValid = true;
        const errorMessages: string[] = [];

        // Validate individual fields
        const fields = [
            { field: this.gravida, name: 'Gravida' },
            { field: this.para, name: 'Para' },
            { field: this.totalTermBirths, name: 'Term Births' },
            { field: this.totalPretermBirths, name: 'Preterm Births' },
            { field: this.totalAbortions, name: 'Abortions' },
            { field: this.totalLivingChildren, name: 'Living Children' },
            { field: this.totalMiscarriages, name: 'Miscarriages' },
            { field: this.totalEctopic, name: 'Ectopic' },
        ];

        for (const { field } of fields) {
            field.validate();
            if (field.error) {
                isValid = false;
                errorMessages.push(field.error);
            }
        }

        // Comprehensive validation: No individual field can exceed Gravida
        if (isValid) {
            const g = Number(this.gravida.value) || 0;

            // Define fields to clear against Gravida
            const obsFields = [
                { value: Number(this.para.value) || 0, name: 'Para' },
                { value: Number(this.totalTermBirths.value) || 0, name: 'Term Births' },
                { value: Number(this.totalPretermBirths.value) || 0, name: 'Preterm Births' },
                { value: Number(this.totalAbortions.value) || 0, name: 'Abortions' },
                { value: Number(this.totalMiscarriages.value) || 0, name: 'Miscarriages' },
                { value: Number(this.totalEctopic.value) || 0, name: 'Ectopic' }
            ];

            if (g > 0) {
                const exceededFields = obsFields.filter(f => f.value > g);
                if (exceededFields.length > 0) {
                    isValid = false;
                    const errorDetails = exceededFields
                        .map(f => `${f.name} (${f.value})`)
                        .join(', ');
                    errorMessages.push(`Invalid values: ${errorDetails} cannot exceed Gravida (${g})`);
                }
            }
        }

        // Critical validation: Total outcomes cannot exceed Gravida
        if (isValid) {
            const g = Number(this.gravida.value) || 0;
            const p = Number(this.para.value) || 0;
            const a = Number(this.totalAbortions.value) || 0;
            const m = Number(this.totalMiscarriages.value) || 0;
            const e = Number(this.totalEctopic.value) || 0;

            const totalOutcomes = p + a + m + e;

            if (g >= 0 && totalOutcomes > g) {
                isValid = false;
                errorMessages.push(`Total outcomes (${totalOutcomes}) exceed Gravida (${g})`);
            }
        }

        if (!isValid && errorMessages.length >= 0) {
            validationErrorToast(errorMessages);
        }

        // Validate GTPAL consistency (as warning, not blocking)
        if (isValid) {
            const consistencyError = this.validateGTPAL();
            if (consistencyError) {
                warningToast(`GTPAL Warning: ${consistencyError}`, {
                    duration: 6000,
                });
                // Don't block save, just warn
            }
        }

        return isValid;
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
    }

    private populateSummaryFields(summary: Partial<ObstetricSummaryResponse>, summaryExists: boolean = false) {
        const values = mapResponseToFormValues(summary);

        this.gravida.value = values.gravida;
        this.para.value = values.para;
        this.totalTermBirths.value = values.totalTermBirths;
        this.totalPretermBirths.value = values.totalPretermBirths;
        this.totalAbortions.value = values.totalAbortions;
        this.totalLivingChildren.value = values.totalLivingChildren;
        this.totalMiscarriages.value = values.totalMiscarriages;
        this.totalEctopic.value = values.totalEctopic;

        // Use the summaryExists flag to determine if summary data exists
        // This distinguishes between "no summary" vs "summary with zero values"
        this.hasSummaryData = summaryExists || this.hasAnySummaryData();

        // Set initial edit state based on whether summary has data
        this.isEditingSummary = !this.hasSummaryData;
    }

    async loadSummary(patientId: string) {
        this.patientId = patientId;
        logger.info("===  Loading obstetric summary ===");

        runInAction(() => {
            this.loadState = DataState.loading();
        });

        try {
            const summaryResult = await getObstetricSummary(patientId);
            if (summaryResult.isData()) {
                runInAction(() => {
                    this.populateSummaryFields(summaryResult.data, true); // Summary exists
                    this.loadState = DataState.data(undefined);
                    this.captureInitialValues();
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
                    }, false); // No summary exists
                    this.loadState = DataState.data(undefined);
                    this.captureInitialValues();
                });
            }
        } catch (err: any) {
            logger.error(" Unexpected error loading obstetric summary:", err);
            const appError = toAppError(err);
            runInAction(() => {
                this.loadState = DataState.error(appError);
            });
            errorToast(appError.message, {
                description: appError.description,
            });
        }
    }

    async submitSummary(): Promise<boolean> {
        if (this.patientId === null) {
            errorToast(this.t("errors.missing_patient_id", { ns: obstetricHistoryNamespace }));
            return false;
        }

        const patientId = this.patientId; // Store in local variable for type safety

        if (!this.hasAnySummaryData()) {
            errorToast(this.t("validation.at_least_one_field", { ns: obstetricHistoryNamespace }));
            return false;
        }

        if (!this.validateSummaryFields()) {
            // Validation errors are already shown in validateSummaryFields()
            return false;
        }

        logger.info("===  Submitting obstetric summary ===");

        runInAction(() => {
            this.submitState = DataState.loading();
        });

        try {
            const summaryPayload = createSummaryPayload(this);

            let summaryResult;

            // If no summary data exists, create new summary, otherwise update
            if (!this.hasSummaryData) {
                logger.info(" Creating new obstetric summary");
                summaryResult = await createObstetricSummary(patientId, summaryPayload);
            } else {
                logger.info("Updating existing obstetric summary");
                summaryResult = await updateObstetricSummary(patientId, summaryPayload);
            }

            if (!summaryResult.isData()) {
                const error = summaryResult.getError();
                throw error;
            }

            runInAction(() => {
                this.populateSummaryFields(summaryResult.data, true); // Summary exists after successful save
                this.submitState = DataState.data(undefined);
                this.captureInitialValues();
            });

            successToast(this.t("success.summary_saved", { ns: obstetricHistoryNamespace }));
            return true;
        } catch (error: any) {
            logger.error(" Failed:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.submitState = DataState.error(appError);
            });
            errorToast(appError.message, {
                description: appError.description,
            });
            return false;
        }
    }

    revertToInitialValues() {
        runInAction(() => {
            if (this.initialPregnancySummary) {
                this.gravida.reset(this.initialPregnancySummary.gravida);
                this.para.reset(this.initialPregnancySummary.para);
                this.totalTermBirths.reset(this.initialPregnancySummary.totalTermBirths);
                this.totalPretermBirths.reset(this.initialPregnancySummary.totalPretermBirths);
                this.totalAbortions.reset(this.initialPregnancySummary.totalAbortions);
                this.totalLivingChildren.reset(this.initialPregnancySummary.totalLivingChildren);
                this.totalMiscarriages.reset(this.initialPregnancySummary.totalMiscarriages);
                this.totalEctopic.reset(this.initialPregnancySummary.totalEctopic);
            } else {
                this.gravida.reset("");
                this.para.reset("");
                this.totalTermBirths.reset("");
                this.totalPretermBirths.reset("");
                this.totalAbortions.reset("");
                this.totalLivingChildren.reset("");
                this.totalMiscarriages.reset("");
                this.totalEctopic.reset("");
            }

            this.submitState = DataState.init();
            this.hasSummaryData = this.hasAnySummaryData();
        });
    }
}
