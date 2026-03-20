import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { toast, errorToast, successToast, warningToast, dismissToast } from "@/ui/components/toast";
import { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { DataState } from "@/ui/utils/data-state";
import { makeAutoObservable, reaction, runInAction, computed } from "mobx";
import type { TFunction } from "i18next";
import type { PregnancyDetailsDto } from "./service";
import { getPregnancyByPatientId, createPregnancy, updatePregnancy } from "./service";
import {
    buildLmpDateValidator,
    buildEddDateValidator,
    buildScanEddDateValidator,
    buildPregnancyEndDateValidator,
    // buildPregnancyOutcomeValidator 
    checkScanEddVariance
} from "@/domain/validation/currentpregrancy-validation";
import { buildPregnancyOutcomeValidator } from "@/domain/validation/currentpregrancy-validation";
import { formatGestationalAgeFromEDDLong } from "@/domain/current-pregnancy";
import { formatLocalDateIso } from "@/core/utils/date-fmt";

export interface CurrentPregnancyStoreProps {
    t: TFunction;
}

export class CurrentPregnancyStore {
    t: TFunction;
    form = new FieldsController();

    // Form Fields
    lmpDate!: FieldState<Date | null>;
    eddDate!: FieldState<Date | null>;
    scanEddDate!: FieldState<Date | null>;
    pregnancyEndDate!: FieldState<Date | null>;
    pregnancyOutcome!: FieldState<string | null>;
    gestationalAge!: FieldState<string>;
    modeOfConception!: FieldState<string | null>;

    // Data
    patientId: string | null = null;
    patientPregId: number = 0;
    pregnancyData: PregnancyDetailsDto | null = null;
    regDate: Date | null = null; // Registration Date for validation

    // States
    loadState: DataState<void> = DataState.init();
    submitState: DataState<void> = DataState.init();

    // Mode tracking
    mode: "create" | "view" | "edit" = "create";

    // Store initial values for unsaved changes detection
    private initialValues: {
        lmpDate: Date | null;
        eddDate: Date | null;
        scanEddDate: Date | null;
        pregnancyEndDate: Date | null;
        pregnancyOutcome: string | null;
        gestationalAge: string;
        modeOfConception: string | null;
    } | null = null;

    constructor({ t }: CurrentPregnancyStoreProps) {
        this.t = t;

        makeAutoObservable(this, {
            t: false,
            form: false,
            loadState: true,
            submitState: true,
            lmpDate: true,
            eddDate: true,
            scanEddDate: true,
            pregnancyEndDate: true,
            pregnancyOutcome: true,
            gestationalAge: true,
            modeOfConception: true,
            patientId: true,
            patientPregId: true,
            pregnancyData: true,
            regDate: true,
            mode: true,

            hasUnsavedChanges: computed,
            isReadOnly: computed,
            isEditing: computed,
            isCreating: computed,
            isLoading: computed,
        });

        this.initFields();
        this.setupReactions();
    }

    // Initialize form fields
    private initFields() {
        // Initial state: mandatory if it's a new form and both are currently empty (which they are)
        const initialRequired = true;

        this.lmpDate = this.form.field<Date | null>("lmpDate", null, {
            validator: buildLmpDateValidator(initialRequired, this.regDate),
        });

        this.eddDate = this.form.field<Date | null>("eddDate", null, {
            validator: buildEddDateValidator(false, null),
        });

        this.scanEddDate = this.form.field<Date | null>("scanEddDate", null, {
            validator: buildScanEddDateValidator(initialRequired, null),
        });

        this.pregnancyEndDate = this.form.field<Date | null>("pregnancyEndDate", null, {
            validator: buildPregnancyEndDateValidator(false, null, null),
        });
        // Clear inline error by default so it doesn't show until user interaction
        this.pregnancyEndDate.clearError();
        this.pregnancyOutcome = this.form.field<string | null>("pregnancyOutcome", null, {
            validator: buildPregnancyOutcomeValidator(false),
        });

        this.gestationalAge = this.form.field<string>("gestationalAge", "", {
            // Read only, no validation needed
        });

        this.modeOfConception = this.form.field<string | null>("modeOfConception", null, {
            // Optional field, no validation required
        });
    }

    // Setup field reactions for dependent validations
    private setupReactions() {
        reaction(
            () => this.lmpDate.value,
            (lmpValue) => {
                this.eddDate.validator = buildEddDateValidator(false, lmpValue);
                this.pregnancyEndDate.validator = buildPregnancyEndDateValidator(
                    false,
                    lmpValue,
                    this.eddDate.value,
                    this.pregnancyOutcome?.value
                );

                if (lmpValue) {
                    // LMP has a value
                    // Validate LMP first - if valid, auto-calculate EDD
                    this.lmpDate.validate();

                    if (!this.isReadOnly) {
                        if (!this.lmpDate.error) {
                            const calculatedEdd = new Date(lmpValue);
                            calculatedEdd.setDate(calculatedEdd.getDate() + 280);
                            this.eddDate.set(calculatedEdd);
                        } else {
                            // LMP invalid (e.g. future date) - do not pre-fill/clear EDD
                            this.eddDate.set(null);
                        }
                    }

                    // Calculate Gestational Age
                    this.recalculateGestationalAge();
                } else {
                    // LMP is cleared - clear all dependent fields and their errors
                    this.eddDate.set(null);
                    this.eddDate.clearError();

                    this.scanEddDate.set(null);
                    this.scanEddDate.clearError();
                }

                // Update validators for either-or requirement
                const isRequired = !lmpValue && !this.scanEddDate.value;
                this.lmpDate.validator = buildLmpDateValidator(isRequired, this.regDate);
                this.scanEddDate.validator = buildScanEddDateValidator(isRequired, this.eddDate.value);

                if (!isRequired) {
                    if (this.lmpDate.value) this.lmpDate.validate(); else this.lmpDate.clearError();
                    if (this.scanEddDate.value) this.scanEddDate.validate(); else this.scanEddDate.clearError();
                }

                // Validate remaining fields if they have values
                if (this.eddDate.value) this.eddDate.validate();
                if (this.pregnancyEndDate.value) this.pregnancyEndDate.validate();
            }
        );

        reaction(
            () => this.eddDate.value,
            (eddValue) => {
                this.scanEddDate.validator = buildScanEddDateValidator(false, eddValue);
                this.pregnancyEndDate.validator = buildPregnancyEndDateValidator(
                    false,
                    this.lmpDate.value,
                    eddValue,
                    this.pregnancyOutcome?.value
                );

                // Recalculate Gestational Age when EDD changes
                this.recalculateGestationalAge();

                if (this.scanEddDate.value) this.scanEddDate.validate();
                if (this.pregnancyEndDate.value) this.pregnancyEndDate.validate();
            }
        );

        // Reaction for Scan EDD changes
        reaction(
            () => this.scanEddDate.value,
            () => {
                // Recalculate Gestational Age when Scan EDD changes
                this.recalculateGestationalAge();

                // Update validators for either-or requirement
                const isRequired = !this.lmpDate.value && !this.scanEddDate.value;
                this.lmpDate.validator = buildLmpDateValidator(isRequired, this.regDate);
                this.scanEddDate.validator = buildScanEddDateValidator(isRequired, this.eddDate.value);

                if (!isRequired) {
                    if (this.lmpDate.value) this.lmpDate.validate(); else this.lmpDate.clearError();
                    if (this.scanEddDate.value) this.scanEddDate.validate(); else this.scanEddDate.clearError();
                }
            }
        );

        // Reaction for Outcome changes
        reaction(
            () => this.pregnancyOutcome.value,
            (outcome) => {
                const isOutcomeSelected = !!outcome;
                this.pregnancyEndDate.validator = buildPregnancyEndDateValidator(
                    isOutcomeSelected,
                    this.lmpDate.value,
                    this.eddDate.value,
                    outcome
                );

                if (!isOutcomeSelected && !this.pregnancyData?.endDate) {
                    this.pregnancyEndDate.set(null);
                }

                this.pregnancyEndDate.clearError();
            }
        );

        // Reaction for Scan EDD Warning (Toast)
        reaction(
            () => this.scanEddWarning,
            (warning) => {
                if (warning && !this.isReadOnly) {
                    warningToast(warning, { 
                        id: "scan-edd-variance-warning",
                        duration: 5000 
                    });
                } else if (!warning) {
                    dismissToast("scan-edd-variance-warning");
                }
            }
        );
    }

    private recalculateGestationalAge() {
        // Only calculate GA from EDD or Scan EDD (NOT from LMP)
        // Priority: Scan EDD > Calculated EDD
        const scanEddValue = this.scanEddDate.value;
        const eddValue = this.eddDate.value;

        // Determine which EDD to use (Scan EDD takes priority)
        const finalEDD = scanEddValue || eddValue;

        if (finalEDD) {
            // Use EDD-based calculation only
            const eddIsoStr = finalEDD.toISOString();
            const formattedAge = formatGestationalAgeFromEDDLong(eddIsoStr);
            this.gestationalAge.set(formattedAge);
        } else {
            // No EDD available, clear GA
            this.gestationalAge.set("");
        }
    }

    /**
     * Capture current values as initial baseline for unsaved changes detection
     */
    private captureInitialValues() {
        this.initialValues = {
            lmpDate: this.lmpDate.value,
            eddDate: this.eddDate.value,
            scanEddDate: this.scanEddDate.value,
            pregnancyEndDate: this.pregnancyEndDate.value,
            pregnancyOutcome: this.pregnancyOutcome.value,
            gestationalAge: this.gestationalAge.value,
            modeOfConception: this.modeOfConception.value,
        };
    }

    /**
     * Check if there are unsaved changes
     */
    get hasUnsavedChanges(): boolean {
        if (!this.initialValues || this.mode === "view") {
            return false;
        }

        // Compare dates using getTime() for accurate comparison
        const lmpChanged = this.initialValues.lmpDate?.getTime() !== this.lmpDate.value?.getTime();
        const eddChanged = this.initialValues.eddDate?.getTime() !== this.eddDate.value?.getTime();
        const scanEddChanged = this.initialValues.scanEddDate?.getTime() !== this.scanEddDate.value?.getTime();
        const endDateChanged = this.initialValues.pregnancyEndDate?.getTime() !== this.pregnancyEndDate.value?.getTime();
        const outcomeChanged = this.initialValues.pregnancyOutcome !== this.pregnancyOutcome.value;
        const modeChanged = this.initialValues.modeOfConception !== this.modeOfConception.value;

        return lmpChanged || eddChanged || scanEddChanged || endDateChanged || outcomeChanged || modeChanged;
    }

    /**
     * Computed properties for simplified component logic
     */
    get isReadOnly(): boolean {
        return this.mode === "view";
    }

    get isEditing(): boolean {
        return this.mode === "edit";
    }

    get isCreating(): boolean {
        return this.mode === "create";
    }

    get lmpOrScanEddRequired(): boolean {
        return !this.lmpDate.value && !this.scanEddDate.value;
    }

    get isLoading(): boolean {
        return this.submitState.isLoading;
    }

    get scanEddWarning(): string | null {
        return checkScanEddVariance(this.scanEddDate.value, this.eddDate.value);
    }

    /**
     * Computed property for pregnancy summary (used in header)
     */
    get pregnancySummary() {
        if (!this.pregnancyData) return null;

        return {
            lmpDate: this.pregnancyData.lmpDate || null,
            eddDate: this.pregnancyData.eddDate || null,
            scanEDD: this.pregnancyData.scanEDD || null,
        };
    }

    // Format date for API
    private formatDateForAPI(date: Date | null): string | null {
        if (!date) return null;
        return formatLocalDateIso(date);
    }

    // Parse date from API
    private parseDate(dateStr: string | null | undefined): Date | null {
        if (!dateStr) return null;
        return new Date(dateStr);
    }

    async loadPregnancyData(patientId: string) {
        this.patientId = patientId;
        logger.info(" Loading pregnancy for patient:", patientId);

        runInAction(() => {
            this.loadState = DataState.loading();
        });

        try {
            const data = (await getPregnancyByPatientId(patientId)).getOrThrow();

            logger.info(" Received data from API:", data);

            runInAction(() => {
                if (data) {
                    this.pregnancyData = data;
                    this.patientPregId = data.patientPregId ?? 0;

                    // Parse and set field values
                    this.lmpDate.value = this.parseDate(data.lmpDate);
                    this.eddDate.value = this.parseDate(data.eddDate);
                    this.scanEddDate.value = this.parseDate(data.scanEDD);
                    this.pregnancyEndDate.value = this.parseDate(data.endDate);
                    this.pregnancyOutcome.set(data.outCome || null);
                    this.gestationalAge.set(data.gestationAge || "");
                    // Trigger calc if needed - checking if we should recalculate or respect backend value?
                    // Usually we recalculate based on dates if available, but let's respect backend first, 
                    // then if dates change, reactions will update it.
                    if (!data.gestationAge) {
                        this.recalculateGestationalAge();
                    }
                    this.modeOfConception.set(data.conceptionMode || null);

                    logger.info(" Field values set:", {
                        lmpDate: this.lmpDate.value,
                        eddDate: this.eddDate.value,
                        scanEddDate: this.scanEddDate.value,
                        pregnancyEndDate: this.pregnancyEndDate.value,
                        outcome: this.pregnancyOutcome.value,
                        modeOfConception: this.modeOfConception.value
                    });

                    this.mode = "view";
                    this.captureInitialValues(); // Capture after loading
                    logger.info(" Loaded existing data, mode: view");
                } else {
                    this.pregnancyData = null;
                    this.patientPregId = 0;
                    this.mode = "create";
                    this.captureInitialValues(); // Capture empty state
                    logger.info(" No data found, mode: create");
                }

                this.loadState = DataState.data(undefined);
            });
        } catch (error) {
            logger.error(" Load failed:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.loadState = DataState.error(appError);
            });
            errorToast(appError.message, {
                description: appError.description,
            });
        }
    }

    // Switch to edit mode
    enterEditMode() {
        runInAction(() => {
            this.mode = "edit";
            this.captureInitialValues(); // Capture state when entering edit mode
            logger.info(" Entered edit mode");
        });
    }

    // Cancel edit and revert
    cancelEdit() {
        if (!this.pregnancyData) return;

        runInAction(() => {
            // Revert to saved data
            this.lmpDate.value = this.parseDate(this.pregnancyData!.lmpDate);
            this.eddDate.value = this.parseDate(this.pregnancyData!.eddDate);
            this.scanEddDate.value = this.parseDate(this.pregnancyData!.scanEDD);
            this.pregnancyEndDate.value = this.parseDate(this.pregnancyData!.endDate);
            this.pregnancyOutcome.value = this.pregnancyData!.outCome || null;

            // Recalculate GA
            // Recalculate GA
            this.recalculateGestationalAge();

            this.modeOfConception.value = this.pregnancyData!.conceptionMode || null;

            // Clear validation errors
            this.lmpDate.clearError();
            this.eddDate.clearError();
            this.scanEddDate.clearError();
            this.pregnancyEndDate.clearError();
            this.pregnancyOutcome.clearError();
            this.modeOfConception.clearError();

            this.mode = "view";
            this.captureInitialValues(); // Update initial values after revert
            logger.info(" Cancelled edit, reverted to view mode");
        });
    }

    // Validate form
    validateForm(): boolean {
        // First check the mandatory cross-field requirement
        if (this.lmpOrScanEddRequired) {
            errorToast("Either Last Menstrual Period (LMP) or Scan EDD is required.");
            // Also trigger validation on fields to show inline errors if needed
            this.lmpDate.validate();
            this.scanEddDate.validate();
            return false;
        }

        const isValid = this.form.validateForm();
        if (!isValid) {
            const errors = this.form.getErrors();
            const errorMessages = Object.entries(errors)
                .map(([name, message]) => `${message}`)
                .join("\n");
            errorToast(`Please fix the errors before saving:\n${errorMessages}`);
        }
        return isValid;
    }

    /**
     * Unified submit method - automatically calls create or update based on mode
     */
    async submit(): Promise<boolean> {
        if (this.mode === "create") {
            return await this.createNewPregnancy();
        } else if (this.mode === "edit") {
            return await this.updateExistingPregnancy();
        }
        return false;
    }

    // Create new pregnancy
    async createNewPregnancy(): Promise<boolean> {
        if (!this.patientId) {
            errorToast("Patient ID is missing. Cannot save pregnancy data.");
            return false;
        }

        // Check if at least one field has data
        const hasAnyData =
            this.lmpDate.value ||
            this.eddDate.value ||
            this.scanEddDate.value ||
            this.pregnancyEndDate.value ||
            this.pregnancyOutcome.value ||
            this.modeOfConception.value;

        if (!hasAnyData) {
            errorToast("Please fill at least one field before saving.");
            return false;
        }

        if (!this.validateForm()) return false;

        logger.info("Creating new pregnancy");

        runInAction(() => {
            this.submitState = DataState.loading();
        });

        try {
            const payload: PregnancyDetailsDto = {
                patientId: this.patientId,
                lmpDate: this.formatDateForAPI(this.lmpDate.value),
                eddDate: this.formatDateForAPI(this.eddDate.value),
                scanEDD: this.formatDateForAPI(this.scanEddDate.value),
                endDate: this.formatDateForAPI(this.pregnancyEndDate.value),
                outCome: this.pregnancyOutcome.value || null,
                conceptionMode: this.modeOfConception.value || null,
                gestationAge: this.gestationalAge.value || null,
            };

            const savedData = (await createPregnancy(payload)).getOrThrow();

            runInAction(() => {
                this.pregnancyData = savedData;
                this.patientPregId = savedData.patientPregId ?? 0;
                this.lmpDate.value = this.parseDate(savedData.lmpDate);
                this.eddDate.value = this.parseDate(savedData.eddDate);
                this.scanEddDate.value = this.parseDate(savedData.scanEDD);
                this.pregnancyEndDate.value = this.parseDate(savedData.endDate);
                this.pregnancyOutcome.value = savedData.outCome || null;
                this.modeOfConception.value = savedData.conceptionMode || null;
                this.gestationalAge.value = savedData.gestationAge || "";
                this.mode = "view";
                this.captureInitialValues();
                this.submitState = DataState.data(undefined);
            });

            successToast("Pregnancy data created successfully");
            logger.info("Created successfully, patientPregId:", this.patientPregId);

            return true;
        } catch (error) {
            logger.error("Create failed:", error);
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

    // Update existing pregnancy
    async updateExistingPregnancy(): Promise<boolean> {
        if (!this.patientId) {
            errorToast("Patient ID is missing. Cannot save.");
            return false;
        }

        if (!this.validateForm()) return false;

        logger.info("Updating pregnancy, ID:", this.patientPregId);

        runInAction(() => {
            this.submitState = DataState.loading();
        });

        try {
            const payload: PregnancyDetailsDto = {
                patientId: this.patientId,
                patientPregId: this.patientPregId,
                lmpDate: this.formatDateForAPI(this.lmpDate.value),
                eddDate: this.formatDateForAPI(this.eddDate.value),
                scanEDD: this.formatDateForAPI(this.scanEddDate.value),
                endDate: this.formatDateForAPI(this.pregnancyEndDate.value),
                outCome: this.pregnancyOutcome.value || null,
                conceptionMode: this.modeOfConception.value || null,
                gestationAge: this.gestationalAge.value || null,
            };

            const savedData = (await updatePregnancy(
                this.patientId,
                this.patientPregId,
                payload
            )).getOrThrow();

            runInAction(() => {
                this.pregnancyData = savedData;
                this.lmpDate.value = this.parseDate(savedData.lmpDate);
                this.eddDate.value = this.parseDate(savedData.eddDate);
                this.scanEddDate.value = this.parseDate(savedData.scanEDD);
                this.pregnancyEndDate.value = this.parseDate(savedData.endDate);
                this.pregnancyOutcome.value = savedData.outCome || null;
                this.modeOfConception.value = savedData.conceptionMode || null;
                this.gestationalAge.value = savedData.gestationAge || "";
                this.mode = "view";
                this.captureInitialValues();
                this.submitState = DataState.data(undefined);
            });

            successToast("Pregnancy data updated successfully");
            logger.info("Updated successfully");

            return true;
        } catch (error) {
            logger.error("Update failed:", error);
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
}