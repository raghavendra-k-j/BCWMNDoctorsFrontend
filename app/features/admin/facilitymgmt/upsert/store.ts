import type { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { FacilityDetails } from "@/domain/facilitymgmt/models/facility-details";
import { type FacilityUpsertPolicy } from "@/domain/facilitymgmt/models/facility-models";
import { getFacilityDetails, getFacilityUpsertPolicy, removeFacilityLogo, updateFacility, uploadFacilityLogo, createFacility } from "@/domain/facilitymgmt/services/facility-service";
import { adminFacilityListRoute } from "@/features/shared/routes/admin-routes";
import { baseNamespace, facilityMgmtNamespace } from "@/i18n/namespaces";
import { errorToast, loadingToast, successToast, toast, validationErrorToast, type ToastId } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { NavigateFunction } from "react-router";
import { FacilityFormStore } from "./form-store";

//#region Context & Types
//Code Review: COMPLETED
export const FacilityUpsertContext = createContext<FacilityUpsertStore | null>(null);

export function useFacilityUpsertStore() {
    const store = useContext(FacilityUpsertContext);
    if (!store) throw new Error("useFacilityUpsertStore must be used within a FacilityUpsertContext.Provider");
    return store;
}

export type FacilityUpsertStoreParams = {
    facilityId: string | null;
    onSave: (facilityId: string) => void;
    navigate: NavigateFunction;
    t: TFunction;
};

type UploadLogoResult = {
    success: boolean;
    facilityDetails: FacilityDetails;
    error?: AppError;
};
//#endregion

//#region Store
//Code Review: COMPLETED
export class FacilityUpsertStore {
    facilityId: string | null;
    onSave: (facilityId: string) => void;
    navigate: NavigateFunction;
    t: TFunction;

    formStore: FacilityFormStore;

    initDataState: DataState<void> = DataState.init();
    saveState: DataState<void> = DataState.init();

    private _facilityDetails: FacilityDetails | null = null;
    private _upsertPolicy: FacilityUpsertPolicy | null = null;

    constructor({ facilityId, onSave, navigate, t }: FacilityUpsertStoreParams) {
        this.facilityId = facilityId;
        this.onSave = onSave;
        this.navigate = navigate;
        this.t = t;
        this.formStore = new FacilityFormStore({ parentStore: this });
        makeObservable<FacilityUpsertStore, "_facilityDetails" | "_upsertPolicy">(this, {
            _facilityDetails: observable.ref,
            _upsertPolicy: observable.ref,
            initDataState: observable.ref,
            saveState: observable.ref,
        });
    }

    //#region Lifecycle
    mount() {
        if (this.initDataState.isInit) {
            this.loadInitData();
        }
    }

    unmount() {
        // No cleanup needed
    }
    //#endregion

    //#region Common Getters, Setters & Helpers
    get facilityDetails(): FacilityDetails {
        if (!this._facilityDetails) throw new Error("facilityDetails is not loaded");
        return this._facilityDetails;
    }

    get upsertPolicy(): FacilityUpsertPolicy {
        if (!this._upsertPolicy) throw new Error("upsertPolicy is not loaded");
        return this._upsertPolicy;
    }
    //#endregion

    //#region Mode Helpers
    get isCreateMode(): boolean {
        return this.facilityId === null;
    }
    //#endregion


    //#region Load Init Data
    async loadInitData() {
        try {
            runInAction(() => this.initDataState = DataState.loading());
            const policy = (await getFacilityUpsertPolicy()).getOrThrow();
            runInAction(() => {
                this._upsertPolicy = policy;
                this.formStore.initFields();
            });

            if (this.isCreateMode) {
                // Create mode: initialize with empty form
                runInAction(() => {
                    this._facilityDetails = null;
                    this.formStore.populateForm(null);
                    this.initDataState = DataState.data(undefined);
                });
            } else {
                // Edit mode: fetch existing facility details
                const details = (await getFacilityDetails(this.facilityId!)).getOrThrow();
                runInAction(() => {
                    this._facilityDetails = details;
                    this.formStore.populateForm(details);
                    this.initDataState = DataState.data(undefined);
                });
            }
        }
        catch (error) {
            logger.error("Error loading facility upsert init data", error);
            const appError = toAppError(error);
            runInAction(() => this.initDataState = DataState.error(appError));
        }
    }
    //#endregion

    //#region Logo Helpers
    get logoUploadPolicy() {
        return this._upsertPolicy!.logoUploadPolicy;
    }

    getCurrentLogoImage(): string | File | null {
        return this.formStore.isLogoRemoved
            ? null
            : (this.formStore.pendingLogo || this._facilityDetails?.logo || null);
    }
    //#endregion

    //#region Save Logic
    hasUnsavedChanges(): boolean {
        return !this.saveState.isSuccess && this.formStore.hasUnsavedChanges;
    }

    async saveFacility() {
        let toastId: ToastId | undefined;

        try {
            if (!this.formStore.form.validateForm()) {
                const errors = this.formStore.form.getErrors();
                const errorMessages = Object.values(errors);
                validationErrorToast(errorMessages);
                return;
            }

            runInAction(() => this.saveState = DataState.loading());

            if (this.isCreateMode) {
                await this.createNewFacility();
            } else {
                await this.updateExistingFacility();
            }
        } catch (error) {
            logger.error("Error saving facility", error);
            const appErr = toAppError(error);
            runInAction(() => this.saveState = DataState.error(appErr));
            errorToast(appErr.message, { description: appErr.description });
        }
    }

    private async createNewFacility() {
        const toastId = loadingToast(this.t("facilityUpsert.messages.creating", { ns: facilityMgmtNamespace }));

        try {
            const createReq = this.formStore.getCreateRequest();
            const result = (await createFacility(createReq)).getOrThrow();

            // Handle logo upload if there's a pending logo
            if (this.formStore.pendingLogo) {
                try {
                    await uploadFacilityLogo(result.id, this.formStore.pendingLogo);
                } catch (logoError) {
                    logger.warn("Logo upload failed after facility creation", logoError);
                    // Continue anyway, facility was created
                }
            }

            successToast(this.t("facilityUpsert.messages.created", { ns: facilityMgmtNamespace }), { id: toastId });

            runInAction(() => {
                this.saveState = DataState.data(undefined);
                this.formStore.pendingLogo = null;
            });

            this.onSave(result.id);
        } catch (error) {
            toast.dismiss(toastId);
            throw error;
        }
    }

    private async updateExistingFacility() {
        const toastId = loadingToast(this.t("facilityUpsert.messages.updating", { ns: facilityMgmtNamespace }));

        try {
            const upsertReq = this.formStore.getUpsertRequest();
            const facilityDetails = (await updateFacility(this.facilityId!, upsertReq)).getOrThrow();

            runInAction(() => { this._facilityDetails = facilityDetails; });

            // Handle Logo
            const logoResult = await this.handleLogoAfterSave(facilityDetails);

            if (logoResult.success) {
                successToast(this.t("facilityUpsert.messages.updated", { ns: facilityMgmtNamespace }), { id: toastId });

                runInAction(() => {
                    this.saveState = DataState.data(undefined);
                    this._facilityDetails = logoResult.facilityDetails;

                    // Clear logo state
                    this.formStore.pendingLogo = null;
                    this.formStore.isLogoRemoved = false;
                });
                this.onSave(this.facilityId!);
            } else {
                this.handleLogoError(logoResult, facilityDetails, toastId);
            }
        } catch (error) {
            toast.dismiss(toastId);
            throw error;
        }
    }

    private async handleLogoAfterSave(facilityDetails: FacilityDetails): Promise<UploadLogoResult> {
        try {
            // Upload new logo if selected
            if (this.formStore.pendingLogo) {
                const updated = (await uploadFacilityLogo(this.facilityId!, this.formStore.pendingLogo)).getOrThrow();
                return { success: true, facilityDetails: updated };
            }
            // Remove logo if requested
            if (this.formStore.isLogoRemoved && this._facilityDetails?.logo) {
                const updated = (await removeFacilityLogo(this.facilityId!)).getOrThrow();
                return { success: true, facilityDetails: updated };
            }
            return { success: true, facilityDetails };
        } catch (error) {
            logger.error("Error processing logo after save", error);
            const appError = toAppError(error);
            return { success: false, facilityDetails, error: appError };
        }
    }

    private handleLogoError(
        result: { error?: AppError },
        facilityDetails: FacilityDetails,
        toastId: ToastId | undefined
    ) {
        runInAction(() => this.saveState = DataState.data(undefined));

        errorToast(result.error?.message, { id: toastId, description: result.error?.description });
    }
    // #endregion
}
//#endregion