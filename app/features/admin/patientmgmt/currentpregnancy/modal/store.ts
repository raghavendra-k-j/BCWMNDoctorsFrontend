import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { toast } from "@/ui/components/toast";
import { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction, computed, reaction } from "mobx";
import { createContext, useContext } from "react";
import type { PregnancyDetails, UpsertPregnancyReq } from "../model";
import { getPregnancyByPatientId, upsertPregnancy } from "../service";
import {
    buildLmpDateValidator,
    buildEddDateValidator,
    buildScanEddDateValidator,
    buildPregnancyEndDateValidator,
    buildPregnancyOutcomeValidator,
} from "@/domain/validation/currentpregrancy-validation";

//region Context and Hook
export const PregnancyUpsertContext = createContext<PregnancyUpsertStore | null>(null);

export const usePregnancyUpsertStore = () => {
    const store = useContext(PregnancyUpsertContext);
    if (!store) {
        throw new Error("usePregnancyUpsertStore must be used within a PregnancyUpsertContext.Provider");
    }
    return store;
};
//endregion

//region Types
export enum PregnancyUpsertMode {
    CREATE = "CREATE",
    UPDATE = "UPDATE",
}

type PregnancyUpsertStoreProps = {
    patientPregId: number | null;
    patientId: number | null;
    onClose: () => void;
    onSave: (id: number) => void;
    mode: PregnancyUpsertMode;
}
//endregion

//region Store
export class PregnancyUpsertStore {
    // Props
    readonly patientPregId: number | null;
    readonly patientId: number | null;
    readonly onClose: () => void;
    readonly onSave: (id: number) => void;
    readonly mode: PregnancyUpsertMode;

    // Form Controller
    form = new FieldsController();

    // Form Fields
    lmpDate!: FieldState<Date | null>;
    eddDate!: FieldState<Date | null>;
    scanEddDate!: FieldState<Date | null>;
    pregnancyEndDate!: FieldState<Date | null>;
    pregnancyOutcome!: FieldState<string>;

    // Data
    pregnancyDetails: PregnancyDetails | null = null;

    // State
    loadState: DataState<undefined> = DataState.init();
    saveState: DataState<number> = DataState.init();

    constructor({ patientPregId, patientId, onClose, onSave, mode }: PregnancyUpsertStoreProps) {
        this.patientPregId = patientPregId;
        this.patientId = patientId;
        this.onClose = onClose;
        this.onSave = onSave;
        this.mode = mode;

        makeObservable(this, {
            loadState: observable.ref,
            saveState: observable.ref,
            isCreateMode: computed,
            isUpdateMode: computed,
            isEmpty: computed,
        });

        this.initFields();
        this.setupReactions();
    }

    //region Getters
    get isCreateMode(): boolean {
        return this.mode === PregnancyUpsertMode.CREATE;
    }

    get isUpdateMode(): boolean {
        return this.mode === PregnancyUpsertMode.UPDATE;
    }

    get isEmpty(): boolean {
        return this.pregnancyDetails === null && this.loadState.isLoaded;
    }
    //endregion

    //region Form Field Initializations
    private initFields() {
        // LMP Date field
        this.lmpDate = this.form.field<Date | null>("lmpDate", null, {
            validator: buildLmpDateValidator(false),
        });

        // EDD Date field
        this.eddDate = this.form.field<Date | null>("eddDate", null, {
            validator: buildEddDateValidator(false, this.lmpDate.value),
        });

        // Scan EDD field
        this.scanEddDate = this.form.field<Date | null>("scanEddDate", null, {
            validator: buildScanEddDateValidator(false, this.eddDate.value),
        });

        // Pregnancy End Date
        this.pregnancyEndDate = this.form.field<Date | null>("pregnancyEndDate", null, {
            validator: buildPregnancyEndDateValidator(
                false,
                this.lmpDate.value,
                this.eddDate.value
            ),
        });

        // Pregnancy Outcome field
        this.pregnancyOutcome = this.form.field<string>("pregnancyOutcome", "", {
            validator: buildPregnancyOutcomeValidator(false),
        });
    }

    private setupReactions() {
        // When LMP changes, update dependent validators
        reaction(
            () => this.lmpDate.value,
            (lmpValue) => {
                this.eddDate.validator = buildEddDateValidator(false, lmpValue);
                this.pregnancyEndDate.validator = buildPregnancyEndDateValidator(
                    false,
                    lmpValue,
                    this.eddDate.value
                );

                if (this.eddDate.value) {
                    this.eddDate.validate();
                }
                if (this.pregnancyEndDate.value) {
                    this.pregnancyEndDate.validate();
                }
            }
        );

        // When EDD changes, update dependent validators
        reaction(
            () => this.eddDate.value,
            (eddValue) => {
                this.scanEddDate.validator = buildScanEddDateValidator(false, eddValue);
                this.pregnancyEndDate.validator = buildPregnancyEndDateValidator(
                    false,
                    this.lmpDate.value,
                    eddValue
                );

                if (this.scanEddDate.value) {
                    this.scanEddDate.validate();
                }
                if (this.pregnancyEndDate.value) {
                    this.pregnancyEndDate.validate();
                }
            }
        );
    }
    //endregion

    //region Load Data
    async loadInitData() {
        if (!this.patientId) {
            // Create mode, no data to load
            runInAction(() => {
                this.loadState = DataState.data(undefined);
            });
            return;
        }

        try {
            runInAction(() => {
                this.loadState = DataState.loading();
            });

            const pregnancyDetails = (await getPregnancyByPatientId(this.patientId)).getOrThrow();
            // pregnancyDetails can be null if no pregnancy record exists
            this.pregnancyDetails = pregnancyDetails;

             runInAction(() => {
                 this.loadState = DataState.data(undefined);
             });

            if (pregnancyDetails) {
                this.populateFormData(pregnancyDetails);
            }
         } catch (error) {
             logger.error("Failed to load pregnancy details", error);
             const appError = toAppError(error);
             runInAction(() => {
                 this.loadState = DataState.error(appError);
             });
         }
     }

    private populateFormData(data: PregnancyDetails) {
        runInAction(() => {
            this.lmpDate.value = data.lmpDate;
            this.eddDate.value = data.eddDate;
            this.scanEddDate.value = data.scanEDD;
            this.pregnancyEndDate.value = data.endDate;
            this.pregnancyOutcome.value = data.outCome || "";
            this.form.captureInitialState();
        });
    }
    //endregion

    //region Utility Methods
    private formatDateForAPI(date: Date | null): string | null {
        if (!date) return null;
        try {
            return date.toISOString().split('T')[0]; // Format as YYYY-MM-DD
        } catch {
            return null;
        }
    }
    //endregion

    //region Form Validation and Saving
    validateForm(): boolean {
        const isFormValid = this.form.validateForm();
        if (!isFormValid) {
            toast.error("Please correct the errors in the form.");
            return false;
        }
        return true;
    }

    async savePregnancyDetails() {
        const isValid = this.validateForm();
        if (!isValid) {
            return;
        }

        try {
            runInAction(() => {
                this.saveState = DataState.loading();
            });

            const upsertReq: UpsertPregnancyReq = {
                patientPregId: this.isUpdateMode ? this.patientPregId : null,
                patientId: this.patientId!,
                lmpDate: this.formatDateForAPI(this.lmpDate.value),
                eddDate: this.formatDateForAPI(this.eddDate.value),
                scanEDD: this.formatDateForAPI(this.scanEddDate.value),
                endDate: this.formatDateForAPI(this.pregnancyEndDate.value),
                outCome: this.pregnancyOutcome.value || null,
            };

            const upsertResult = (await upsertPregnancy(upsertReq)).getOrThrow();

            runInAction(() => {
                this.saveState = DataState.data(upsertResult);
            });

            this.onSave(upsertResult);

            const successMessage = this.isUpdateMode 
                ? "Pregnancy updated successfully." 
                : "Pregnancy created successfully.";
            toast.success(successMessage);
        } catch (error) {
            logger.error("Failed to save pregnancy details", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.saveState = DataState.error(appError);
            });
            toast.error(appError.message, {
                description: appError.description
            });
        }
    }
    //endregion
}
//endregion