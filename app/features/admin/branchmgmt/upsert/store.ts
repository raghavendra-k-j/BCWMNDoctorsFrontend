import type { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { BranchDetails } from "@/domain/facilitymgmt/models/branch-details";
import { type BranchUpsertPolicy } from "@/domain/facilitymgmt/models/branch-models";
import { createBranch, getBranchDetails, getBranchUpsertPolicy, removeBranchLogo, updateBranch, uploadBranchLogo } from "@/domain/facilitymgmt/services/branch-service";
import { baseNamespace, facilityMgmtNamespace } from "@/i18n/namespaces";
import { errorToast, loadingToast, successToast, toast, validationErrorToast, type ToastId } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { NavigateFunction } from "react-router";
import { BranchFormStore } from "./form-store";

//#region Context & Types
//Code Review: COMPLETED
export const BranchUpsertContext = createContext<BranchUpsertStore | null>(null);

export function useBranchUpsertStore() {
    const store = useContext(BranchUpsertContext);
    if (!store) throw new Error("useBranchUpsertStore must be used within a BranchUpsertContext.Provider");
    return store;
}

export type BranchUpsertStoreParams = {
    facilityId: string;
    branchId: string | null;
    onSave: (branchDetails: BranchDetails) => void;
    navigate: NavigateFunction;
    navigateToEditMode: (branchId: string) => void;
    t: TFunction;
};

type UploadLogoResult = {
    success: boolean;
    branchDetails: BranchDetails;
    error?: AppError;
};
//#endregion

//#region Store
//Code Review: COMPLETED
export class BranchUpsertStore {
    facilityId: string;
    branchId: string | null;
    onSave: (branchDetails: BranchDetails) => void;
    navigate: NavigateFunction;
    navigateToEditMode: (branchId: string) => void;
    t: TFunction;

    formStore: BranchFormStore;

    initDataState: DataState<void> = DataState.init();
    saveState: DataState<void> = DataState.init();

    private _branchDetails: BranchDetails | null = null;
    private _upsertPolicy: BranchUpsertPolicy | null = null;

    constructor({ facilityId, branchId, onSave, navigate, navigateToEditMode, t }: BranchUpsertStoreParams) {
        this.facilityId = facilityId;
        this.branchId = branchId;
        this.onSave = onSave;
        this.navigate = navigate;
        this.navigateToEditMode = navigateToEditMode;
        this.t = t;
        this.formStore = new BranchFormStore({ parentStore: this });
        makeObservable<BranchUpsertStore, "_branchDetails" | "_upsertPolicy">(this, {
            _branchDetails: observable.ref,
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
    get isUpdate(): boolean {
        return !!this.branchId;
    }

    get branchDetails(): BranchDetails {
        if (!this._branchDetails) throw new Error("branchDetails is not loaded");
        return this._branchDetails;
    }

    get upsertPolicy(): BranchUpsertPolicy {
        if (!this._upsertPolicy) throw new Error("upsertPolicy is not loaded");
        return this._upsertPolicy;
    }
    //#endregion


    //#region Load Init Data
    async loadInitData() {
        try {
            runInAction(() => this.initDataState = DataState.loading());
            const policy = (await getBranchUpsertPolicy(this.facilityId)).getOrThrow();
            let details: BranchDetails | null = null;
            if (this.isUpdate) {
                details = (await getBranchDetails(this.facilityId, this.branchId!)).getOrThrow();
            }
            runInAction(() => {
                this._upsertPolicy = policy;
                this.formStore.initFields();
                if (details) {
                    this._branchDetails = details;
                    this.formStore.populateForm(details);
                } else {
                    this.formStore.populateForm(null);
                }
                this.initDataState = DataState.data(undefined);
            });
        }
        catch (error) {
            logger.error("Error loading branch upsert init data", error);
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
            : (this.formStore.pendingLogo || this._branchDetails?.logo || null);
    }
    //#endregion

    //#region Save Logic
    hasUnsavedChanges(): boolean {
        return !this.saveState.isSuccess && this.formStore.hasUnsavedChanges;
    }

    async saveBranch() {
        let toastId: ToastId | undefined;

        try {
            if (!this.formStore.form.validateForm()) {
                const errors = this.formStore.form.getErrors();
                const errorMessages = Object.values(errors);
                validationErrorToast(errorMessages);
                return;
            }

            const isUpdate = this.isUpdate;
            const loadingMsg = isUpdate
                ? "branchUpsert.messages.updating"
                : "branchUpsert.messages.creating";

            toastId = loadingToast(this.t(loadingMsg, { ns: facilityMgmtNamespace }));
            runInAction(() => this.saveState = DataState.loading());

            // Upsert Branch
            const upsertReq = this.formStore.getUpsertRequest();
            const branchDetails = isUpdate
                ? (await updateBranch(this.facilityId, this.branchId!, upsertReq)).getOrThrow()
                : (await createBranch(this.facilityId, upsertReq)).getOrThrow();

            runInAction(() => { this._branchDetails = branchDetails; });

            // Handle Logo
            const logoResult = await this.handleLogoAfterSave(branchDetails, isUpdate);

            if (logoResult.success) {
                const successMsg = isUpdate ? "branchUpsert.messages.updated" : "branchUpsert.messages.created";
                successToast(this.t(successMsg, { ns: facilityMgmtNamespace }), { id: toastId });

                runInAction(() => {
                    this.saveState = DataState.data(undefined);
                    this._branchDetails = logoResult.branchDetails;

                    // Clear logo state
                    this.formStore.pendingLogo = null;
                    this.formStore.isLogoRemoved = false;
                });
                this.onSave(logoResult.branchDetails);
            } else {
                this.handleLogoError(logoResult, isUpdate, branchDetails, toastId);
            }
        } catch (error) {
            logger.error("Error saving branch", error);
            const appErr = toAppError(error);
            runInAction(() => this.saveState = DataState.error(appErr));
            errorToast(appErr.message, { description: appErr.description, id: toastId });
        }
    }

    private async handleLogoAfterSave(branchDetails: BranchDetails, isUpdate: boolean): Promise<UploadLogoResult> {
        try {
            // Upload new logo if selected
            if (this.formStore.pendingLogo) {
                const updated = (await uploadBranchLogo(this.facilityId, branchDetails.branchId, this.formStore.pendingLogo)).getOrThrow();
                return { success: true, branchDetails: updated };
            }
            // Remove logo if requested
            if (this.formStore.isLogoRemoved && isUpdate && this._branchDetails?.logo) {
                const updated = (await removeBranchLogo(this.facilityId, branchDetails.branchId)).getOrThrow();
                return { success: true, branchDetails: updated };
            }
            return { success: true, branchDetails };
        } catch (error) {
            logger.error("Error processing logo after save", error);
            const appError = toAppError(error);
            return { success: false, branchDetails, error: appError };
        }
    }

    private handleLogoError(
        result: { error?: AppError },
        isUpdate: boolean,
        branchDetails: BranchDetails,
        toastId: ToastId | undefined
    ) {
        runInAction(() => this.saveState = DataState.data(undefined));

        if (!isUpdate) {
            errorToast(this.t("branchUpsert.messages.logoUploadFailed", { ns: facilityMgmtNamespace }), { id: toastId });
            this.navigateToEditMode(branchDetails.branchId);
        } else {
            errorToast(result.error?.message, { id: toastId, description: result.error?.description });
        }
    }
    // #endregion
}
//#endregion
