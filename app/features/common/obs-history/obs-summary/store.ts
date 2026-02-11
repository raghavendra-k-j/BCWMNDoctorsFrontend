import { DataState } from "@/ui/utils/data-state";
import { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { makeAutoObservable, runInAction } from "mobx";
import { toast } from "sonner";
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
    validateGTPALConsistency,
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
        });
        this.para = this.form.field<string>(ObsSummaryFieldNames.PARA, "", {
            validator: buildParaValidator(false),
        });
        this.totalTermBirths = this.form.field<string>(ObsSummaryFieldNames.TOTAL_TERM_BIRTHS, "", {
            validator: buildTermBirthsValidator(false),
        });
        this.totalPretermBirths = this.form.field<string>(ObsSummaryFieldNames.TOTAL_PRETERM_BIRTHS, "", {
            validator: buildPretermBirthsValidator(false),
        });
        this.totalAbortions = this.form.field<string>(ObsSummaryFieldNames.TOTAL_ABORTIONS, "", {
            validator: buildAbortionsValidator(false),
        });
        this.totalLivingChildren = this.form.field<string>(ObsSummaryFieldNames.TOTAL_LIVING_CHILDREN, "", {
            validator: buildLivingChildrenValidator(false),
        });
        this.totalMiscarriages = this.form.field<string>(ObsSummaryFieldNames.TOTAL_MISCARRIAGES, "", {
            validator: buildMiscarriagesValidator(false),
        });
        this.totalEctopic = this.form.field<string>(ObsSummaryFieldNames.TOTAL_ECTOPIC, "", {
            validator: buildMiscarriagesValidator(false), // Reuse miscarriages validator for now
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
        // const consistencyError = this.validateGTPAL();
        // if (consistencyError) {
        //     toast.warning(this.t("validation.gtpal_warning", {
        //         ns: obstetricHistoryNamespace,
        //         message: consistencyError
        //     }));
        //     // Don't block save, just warn
        // }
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

    private populateSummaryFields(summary: Partial<ObstetricSummaryResponse>) {
        const values = mapResponseToFormValues(summary);

        this.gravida.value = values.gravida;
        this.para.value = values.para;
        this.totalTermBirths.value = values.totalTermBirths;
        this.totalPretermBirths.value = values.totalPretermBirths;
        this.totalAbortions.value = values.totalAbortions;
        this.totalLivingChildren.value = values.totalLivingChildren;
        this.totalMiscarriages.value = values.totalMiscarriages;
        this.totalEctopic.value = values.totalEctopic;

        this.hasSummaryData = !!(
            summary.gravida || summary.para || summary.totalTermBirths ||
            summary.totalPretermBirths || summary.totalAbortions ||
            summary.totalLivingChildren || summary.totalMiscarriages || summary.ectopic
        );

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
                    this.populateSummaryFields(summaryResult.data);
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
                    });
                    this.loadState = DataState.data(undefined);
                    this.captureInitialValues();
                });
            }
        } catch (err: any) {
            logger.error(" Unexpected error loading obstetric summary:", err);
            runInAction(() => {
                this.loadState = DataState.error(toAppError(err));
            });
            toast.error(this.t("status.load_error", { ns: obstetricHistoryNamespace }));
        }
    }

    async submitSummary(): Promise<boolean> {
        if (this.patientId === null) {
            toast.error(this.t("errors.missing_patient_id", { ns: obstetricHistoryNamespace }));
            return false;
        }

        const patientId = this.patientId; // Store in local variable for type safety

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

            this.submitState = DataState.init();
            this.hasSummaryData = this.hasAnySummaryData();
            this.captureInitialValues();
        });
    }
}
