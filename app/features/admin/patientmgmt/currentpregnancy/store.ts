// import { toAppError } from "@/core/error/app-error-factory";
// import { logger } from "@/core/utils/logger";
// import type { SessionStore } from "@/features/session/store";
// import { commonNamespace, pregnancyNamespace } from "@/i18n/namespaces";
// import { toast } from "@/ui/components/toast";
// import { FieldState } from "@/ui/forms/field-state";
// import { FieldsController } from "@/ui/forms/fields-controller";
// import { DataState } from "@/ui/utils/data-state";
// import type { TFunction } from "i18next";
// import { makeObservable, observable, runInAction } from "mobx";
// import { createContext, useContext } from "react";
// import type { NavigateFunction } from "react-router";

// //region Types
// export interface CurrentPregnancyStoreProps {
//     navigate: NavigateFunction;
//     sessionStore: SessionStore;
//     t: TFunction;
//     patientId?: number;
// }

// export interface PregnancyData {
//     pregnancyId: number;
//     lmpDate: string | null;
//     eddDate: string | null;
//     scanEddDate: string | null;
//     pregnancyEndDate: string | null;
//     pregnancyOutcome: string;
// }

// export interface SavePregnancyReq {
//     patientId: number;
//     lmpDate: string | null;
//     eddDate: string | null;
//     scanEddDate: string | null;
//     pregnancyEndDate: string | null;
//     pregnancyOutcome: string | null;
// }

// //region Store
// export class CurrentPregnancyStore {
//     navigate: NavigateFunction;
//     sessionStore: SessionStore;
//     t: TFunction;

//     // Patient identification
//     patientId: number | null = null;
//     pregnancyId: number | null = null;

//     // Form Controller
//     form = new FieldsController();

//     // Form Fields
//     lmpDate!: FieldState<Date | null>;
//     eddDate!: FieldState<Date | null>;
//     scanEddDate!: FieldState<Date | null>;
//     pregnancyEndDate!: FieldState<Date | null>;
//     pregnancyOutcome!: FieldState<string>;

//     // Data States
//     loadState: DataState<void> = DataState.init();
//     saveState: DataState<void> = DataState.init();

//     //region Constructor
//     constructor({ navigate, sessionStore, t, patientId }: CurrentPregnancyStoreProps) {
//         this.navigate = navigate;
//         this.sessionStore = sessionStore;
//         this.t = t;
//         this.patientId = patientId || null;

//         makeObservable(this, {
//             patientId: observable,
//             pregnancyId: observable,
//             loadState: observable.ref,
//             saveState: observable.ref,
//         });

//         this.initFields();
//     }
//     //endregion

//     //region Form Field Initializations
//     private initFields() {
//         this.lmpDate = this.form.field<Date | null>("lmpDate", null, {
//             // validator: () => ({ isValid: true }),
//         });
//         this.eddDate = this.form.field<Date | null>("eddDate", null, {
//             // validator: () => ({ isValid: true }),
//         });
//         this.scanEddDate = this.form.field<Date | null>("scanEddDate", null, {
//             // validator: () => ({ isValid: true }),
//         });
//         this.pregnancyEndDate = this.form.field<Date | null>("pregnancyEndDate", null, {
//             // validator: () => ({ isValid: true }),
//         });
//         this.pregnancyOutcome = this.form.field<string>("pregnancyOutcome", "", {
//             // validator: () => ({ isValid: true }),
//         });
//     }

//     get hasUnsavedChanges(): boolean {
//         if (this.saveState.isSuccess) {
//             return false;
//         }
//         return this.form.hasChanges;
//     }
//     //endregion

//     //region Utility Methods
//     /**
//      * Convert date string to Date object
//      */
//     private parseDate(dateString: string | null | undefined): Date | null {
//         if (!dateString) return null;
//         try {
//             const date = new Date(dateString);
//             return isNaN(date.getTime()) ? null : date;
//         } catch {
//             return null;
//         }
//     }

//     /**
//      * Convert Date object to ISO string for API
//      */
//     private formatDateForAPI(date: Date | null): string | null {
//         if (!date) return null;
//         try {
//             return date.toISOString();
//         } catch {
//             return null;
//         }
//     }
//     //endregion

//     //region Load Data
//     async loadCurrentPregnancy() {
//         if (!this.patientId) {
//             logger.error("Patient ID is required to load pregnancy data");
//             return;
//         }

//         runInAction(() => {
//             this.loadState = DataState.loading();
//         });

//         try {
//             // TODO: Replace with actual API call
//             // import { getCurrentPregnancy } from "@/domain/pregnancy/services/pregnancy-service";
//             // const result = await getCurrentPregnancy(this.patientId);
//             // const pregnancy = result.getOrThrow();

//             // Mock data for now
//             const pregnancy: PregnancyData = {
//                 pregnancyId: 1,
//                 lmpDate: null,
//                 eddDate: null,
//                 scanEddDate: null,
//                 pregnancyEndDate: null,
//                 pregnancyOutcome: ""
//             };

//             runInAction(() => {
//                 this.pregnancyId = pregnancy.pregnancyId;
//                 this.lmpDate.value = this.parseDate(pregnancy.lmpDate);
//                 this.eddDate.value = this.parseDate(pregnancy.eddDate);
//                 this.scanEddDate.value = this.parseDate(pregnancy.scanEddDate);
//                 this.pregnancyEndDate.value = this.parseDate(pregnancy.pregnancyEndDate);
//                 this.pregnancyOutcome.value = pregnancy.pregnancyOutcome || "";

//                 this.loadState = DataState.data(undefined);
//                 this.form.captureInitialState();
//             });
//         } catch (error) {
//             logger.error("Error loading pregnancy data", error);
//             const appError = toAppError(error);
//             runInAction(() => {
//                 this.loadState = DataState.error(appError);
//             });
//         }
//     }
//     //endregion

//     //region Save Logic
//     buildSavePregnancyReq(): SavePregnancyReq {
//         if (!this.patientId) {
//             throw new Error("Patient ID is required");
//         }

//         return {
//             patientId: this.patientId,
//             lmpDate: this.formatDateForAPI(this.lmpDate.value),
//             eddDate: this.formatDateForAPI(this.eddDate.value),
//             scanEddDate: this.formatDateForAPI(this.scanEddDate.value),
//             pregnancyEndDate: this.formatDateForAPI(this.pregnancyEndDate.value),
//             pregnancyOutcome: this.pregnancyOutcome.value || null,
//         };
//     }

//     validateForm(): boolean {
//         // No validation required for this form
//         return true;
//     }

//     async savePregnancy() {
//         if (!this.validateForm()) {
//             toast.error(this.t("form_validation_failed_message", { ns: commonNamespace }));
//             return false;
//         }

//         const toastId = toast.loading(
//             this.t("save_pregnancy_in_progress", { ns: pregnancyNamespace })
//         );

//         try {
//             runInAction(() => {
//                 this.saveState = DataState.loading();
//             });

//             const req = this.buildSavePregnancyReq();

//             // TODO: Replace with actual API call
//             // import { updateCurrentPregnancy, createCurrentPregnancy } from "@/domain/pregnancy/services/pregnancy-service";
//             // const result = this.pregnancyId 
//             //     ? await updateCurrentPregnancy(this.pregnancyId, req)
//             //     : await createCurrentPregnancy(req);
//             // const savedPregnancy = result.getOrThrow();

//             // Mock success for now
//             const savedPregnancy: PregnancyData = {
//                 pregnancyId: this.pregnancyId || 1,
//                 lmpDate: req.lmpDate,
//                 eddDate: req.eddDate,
//                 scanEddDate: req.scanEddDate,
//                 pregnancyEndDate: req.pregnancyEndDate,
//                 pregnancyOutcome: req.pregnancyOutcome || "",
//             };

//             toast.success(
//                 this.t("save_pregnancy_success", { ns: pregnancyNamespace }),
//                 { id: toastId }
//             );

//             runInAction(() => {
//                 this.pregnancyId = savedPregnancy.pregnancyId;
//                 this.lmpDate.value = this.parseDate(savedPregnancy.lmpDate);
//                 this.eddDate.value = this.parseDate(savedPregnancy.eddDate);
//                 this.scanEddDate.value = this.parseDate(savedPregnancy.scanEddDate);
//                 this.pregnancyEndDate.value = this.parseDate(savedPregnancy.pregnancyEndDate);
//                 this.pregnancyOutcome.value = savedPregnancy.pregnancyOutcome || "";

//                 this.saveState = DataState.data(undefined);
//                 this.form.captureInitialState();
//             });

//             return true;
//         } catch (error) {
//             logger.error("Error saving pregnancy data", error);
//             const appError = toAppError(error);
//             toast.error(appError.message, {
//                 description: appError.description,
//                 id: toastId,
//             });
//             runInAction(() => {
//                 this.saveState = DataState.error(appError);
//             });
//             return false;
//         }
//     }
//     //endregion
// }




import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { SessionStore } from "@/features/session/store";
import { commonNamespace, pregnancyNamespace } from "@/i18n/namespaces";
import { toast } from "@/ui/components/toast";
import { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction, computed, reaction } from "mobx";
import { createContext, useContext } from "react";
import type { NavigateFunction } from "react-router";
import {
    buildLmpDateValidator,
    buildEddDateValidator,
    buildScanEddDateValidator,
    buildPregnancyEndDateValidator,
    buildPregnancyOutcomeValidator,
} from "@/domain/validation/currentpregrancy-validation";
// import { buildPregnancyOutcomeValidator } from "@/domain/validation/currentpregrancy-validation";

//region Types
export interface CurrentPregnancyStoreProps {
    navigate: NavigateFunction;
    sessionStore: SessionStore;
    t: TFunction;
    patientId?: number;
}

export interface PregnancyData {
    pregnancyId: number;
    lmpDate: string | null;
    eddDate: string | null;
    scanEddDate: string | null;
    pregnancyEndDate: string | null;
    pregnancyOutcome: string;
}

export interface SavePregnancyReq {
    patientId: number;
    lmpDate: string | null;
    eddDate: string | null;
    scanEddDate: string | null;
    pregnancyEndDate: string | null;
    pregnancyOutcome: string | null;
}

//region Store
export class CurrentPregnancyStore {
    navigate: NavigateFunction;
    sessionStore: SessionStore;
    t: TFunction;

    // Patient identification
    patientId: number | null = null;
    pregnancyId: number | null = null;

    // Form Controller
    form = new FieldsController();

    // Form Fields
    lmpDate!: FieldState<Date | null>;
    eddDate!: FieldState<Date | null>;
    scanEddDate!: FieldState<Date | null>;
    pregnancyEndDate!: FieldState<Date | null>;
    pregnancyOutcome!: FieldState<string>;

    // Data States
    loadState: DataState<void> = DataState.init();
    saveState: DataState<void> = DataState.init();

    //region Constructor
    constructor({ navigate, sessionStore, t, patientId }: CurrentPregnancyStoreProps) {
        this.navigate = navigate;
        this.sessionStore = sessionStore;
        this.t = t;
        this.patientId = patientId || null;

        makeObservable(this, {
            patientId: observable,
            pregnancyId: observable,
            loadState: observable.ref,
            saveState: observable.ref,
            hasUnsavedChanges: computed,
        });

        this.initFields();
        this.setupReactions();
    }
    //endregion

    //region Form Field Initializations
    private initFields() {
        // LMP Date field - validates independently
        this.lmpDate = this.form.field<Date | null>("lmpDate", null, {
            validator: buildLmpDateValidator(false),
        });

        // EDD Date field - validates based on LMP
        this.eddDate = this.form.field<Date | null>("eddDate", null, {
            validator: buildEddDateValidator(false, this.lmpDate.value),
        });

        // Scan EDD field - validates based on calculated EDD
        this.scanEddDate = this.form.field<Date | null>("scanEddDate", null, {
            validator: buildScanEddDateValidator(false, this.eddDate.value),
        });

        // Pregnancy End Date - validates based on LMP and EDD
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

    /**
     * Setup MobX reactions to automatically revalidate dependent fields
     * when key dates change
     */
    private setupReactions() {
        // When LMP changes, update EDD and Pregnancy End Date validators
        reaction(
            () => this.lmpDate.value,
            (lmpValue) => {
                // Update EDD validator with new LMP value
                this.eddDate.validator = buildEddDateValidator(false, lmpValue);
                
                // Update Pregnancy End Date validator with new LMP value
                this.pregnancyEndDate.validator = buildPregnancyEndDateValidator(
                    false,
                    lmpValue,
                    this.eddDate.value
                );

                // Revalidate if fields have values
                if (this.eddDate.value) {
                    this.eddDate.validate();
                }
                if (this.pregnancyEndDate.value) {
                    this.pregnancyEndDate.validate();
                }
            }
        );

        // When EDD changes, update Scan EDD and Pregnancy End Date validators
        reaction(
            () => this.eddDate.value,
            (eddValue) => {
                // Update Scan EDD validator with new EDD value
                this.scanEddDate.validator = buildScanEddDateValidator(false, eddValue);
                
                // Update Pregnancy End Date validator with new EDD value
                this.pregnancyEndDate.validator = buildPregnancyEndDateValidator(
                    false,
                    this.lmpDate.value,
                    eddValue
                );

                // Revalidate if fields have values
                if (this.scanEddDate.value) {
                    this.scanEddDate.validate();
                }
                if (this.pregnancyEndDate.value) {
                    this.pregnancyEndDate.validate();
                }
            }
        );
    }

    get hasUnsavedChanges(): boolean {
        if (this.saveState.isSuccess) {
            return false;
        }
        return this.form.hasChanges;
    }
    //endregion

    //region Utility Methods
    /**
     * Convert date string to Date object
     */
    private parseDate(dateString: string | null | undefined): Date | null {
        if (!dateString) return null;
        try {
            const date = new Date(dateString);
            return isNaN(date.getTime()) ? null : date;
        } catch {
            return null;
        }
    }

    /**
     * Convert Date object to ISO string for API
     */
    private formatDateForAPI(date: Date | null): string | null {
        if (!date) return null;
        try {
            return date.toISOString();
        } catch {
            return null;
        }
    }

    /**
     * Calculate EDD from LMP using Naegele's rule (LMP + 280 days)
     */
    calculateEddFromLmp(): Date | null {
        if (!this.lmpDate.value) return null;
        
        const edd = new Date(this.lmpDate.value);
        edd.setDate(edd.getDate() + 280); // Add 280 days (40 weeks)
        return edd;
    }

    /**
     * Auto-calculate and set EDD based on LMP
     */
    autoCalculateEdd() {
        const calculatedEdd = this.calculateEddFromLmp();
        if (calculatedEdd) {
            runInAction(() => {
                this.eddDate.value = calculatedEdd;
            });
        }
    }

    /**
     * Calculate gestational age in weeks from LMP to a given date
     */
    calculateGestationalAge(fromDate: Date = new Date()): number | null {
        if (!this.lmpDate.value) return null;
        
        const diffInMs = fromDate.getTime() - this.lmpDate.value.getTime();
        const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
        const weeks = Math.floor(diffInDays / 7);
        
        return weeks >= 0 ? weeks : null;
    }
    //endregion

    //region Load Data
    async loadCurrentPregnancy() {
        if (!this.patientId) {
            logger.error("Patient ID is required to load pregnancy data");
            return;
        }

        runInAction(() => {
            this.loadState = DataState.loading();
        });

        try {
            // TODO: Replace with actual API call
            // import { getCurrentPregnancy } from "@/domain/pregnancy/services/pregnancy-service";
            // const result = await getCurrentPregnancy(this.patientId);
            // const pregnancy = result.getOrThrow();

            // Mock data for now
            const pregnancy: PregnancyData = {
                pregnancyId: 1,
                lmpDate: null,
                eddDate: null,
                scanEddDate: null,
                pregnancyEndDate: null,
                pregnancyOutcome: ""
            };

            runInAction(() => {
                this.pregnancyId = pregnancy.pregnancyId;
                this.lmpDate.value = this.parseDate(pregnancy.lmpDate);
                this.eddDate.value = this.parseDate(pregnancy.eddDate);
                this.scanEddDate.value = this.parseDate(pregnancy.scanEddDate);
                this.pregnancyEndDate.value = this.parseDate(pregnancy.pregnancyEndDate);
                this.pregnancyOutcome.value = pregnancy.pregnancyOutcome || "";

                this.loadState = DataState.data(undefined);
                this.form.captureInitialState();
            });
        } catch (error) {
            logger.error("Error loading pregnancy data", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.loadState = DataState.error(appError);
            });
        }
    }
    //endregion

    //region Save Logic
    buildSavePregnancyReq(): SavePregnancyReq {
        if (!this.patientId) {
            throw new Error("Patient ID is required");
        }

        return {
            patientId: this.patientId,
            lmpDate: this.formatDateForAPI(this.lmpDate.value),
            eddDate: this.formatDateForAPI(this.eddDate.value),
            scanEddDate: this.formatDateForAPI(this.scanEddDate.value),
            pregnancyEndDate: this.formatDateForAPI(this.pregnancyEndDate.value),
            pregnancyOutcome: this.pregnancyOutcome.value || null,
        };
    }

    validateForm(): boolean {
        // Validate all fields and collect results
        const lmpValidation = this.lmpDate.validate();
        const eddValidation = this.eddDate.validate();
        const scanEddValidation = this.scanEddDate.validate();
        const pregnancyEndDateValidation = this.pregnancyEndDate.validate();
        const pregnancyOutcomeValidation = this.pregnancyOutcome.validate();

        // Check if all validations passed
        const isValid = 
            lmpValidation.isValid &&
            eddValidation.isValid &&
            scanEddValidation.isValid &&
            pregnancyEndDateValidation.isValid &&
            pregnancyOutcomeValidation.isValid;

        // Log validation errors for debugging
        if (!isValid) {
            logger.warn("Form validation failed", {
                lmp: lmpValidation,
                edd: eddValidation,
                scanEdd: scanEddValidation,
                pregnancyEndDate: pregnancyEndDateValidation,
                pregnancyOutcome: pregnancyOutcomeValidation,
            });
        }

        return isValid;
    }

    async savePregnancy() {
        if (!this.validateForm()) {
            toast.error(this.t("form_validation_failed_message", { ns: commonNamespace }));
            return false;
        }

        const toastId = toast.loading(
            this.t("save_pregnancy_in_progress", { ns: pregnancyNamespace })
        );

        try {
            runInAction(() => {
                this.saveState = DataState.loading();
            });

            const req = this.buildSavePregnancyReq();

            // TODO: Replace with actual API call
            // import { updateCurrentPregnancy, createCurrentPregnancy } from "@/domain/pregnancy/services/pregnancy-service";
            // const result = this.pregnancyId 
            //     ? await updateCurrentPregnancy(this.pregnancyId, req)
            //     : await createCurrentPregnancy(req);
            // const savedPregnancy = result.getOrThrow();

            // Mock success for now
            const savedPregnancy: PregnancyData = {
                pregnancyId: this.pregnancyId || 1,
                lmpDate: req.lmpDate,
                eddDate: req.eddDate,
                scanEddDate: req.scanEddDate,
                pregnancyEndDate: req.pregnancyEndDate,
                pregnancyOutcome: req.pregnancyOutcome || "",
            };

            toast.success(
                this.t("save_pregnancy_success", { ns: pregnancyNamespace }),
                { id: toastId }
            );

            runInAction(() => {
                this.pregnancyId = savedPregnancy.pregnancyId;
                this.lmpDate.value = this.parseDate(savedPregnancy.lmpDate);
                this.eddDate.value = this.parseDate(savedPregnancy.eddDate);
                this.scanEddDate.value = this.parseDate(savedPregnancy.scanEddDate);
                this.pregnancyEndDate.value = this.parseDate(savedPregnancy.pregnancyEndDate);
                this.pregnancyOutcome.value = savedPregnancy.pregnancyOutcome || "";

                this.saveState = DataState.data(undefined);
                this.form.captureInitialState();
            });

            return true;
        } catch (error) {
            logger.error("Error saving pregnancy data", error);
            const appError = toAppError(error);
            toast.error(appError.message, {
                description: appError.description,
                id: toastId,
            });
            runInAction(() => {
                this.saveState = DataState.error(appError);
            });
            return false;
        }
    }
    //endregion
}