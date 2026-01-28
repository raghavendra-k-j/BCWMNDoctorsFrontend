import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { FieldsController } from "@/ui/forms/fields-controller";
import type { FieldState } from "@/ui/forms/field-state";
import { DataState } from "@/ui/utils/data-state";
import { FacilityUpdateReqSchema } from "@/domain/branch-management/models/facility-upsert-models";
import * as facilityValidations from "@/domain/validation/facility-validations";
import {
    getBranchById,
    updateBranch,
    uploadBranchLogo,
    getFacilityTypeOptions,
} from "@/domain/branch-management/services/facility-service";
import { toAppError } from "@/core/error/app-error-factory";
import { errorToast, loadingToast, successToast, type ToastId } from "@/ui/components/toast";
import { facilityMgmtNamespace } from "@/i18n/namespaces";
import type { TFunction } from "i18next";
import type { FacilityType } from "@/domain/branch-management/models/facility-type";
import { logger } from "@/core/utils/logger";
import type { FacilityListItem } from "@/domain/branch-management/models/facility-list-item";

export class BranchUpdateStore {
    t: TFunction;
    facilityId: string;
    branchId: string;

    facilityTypes: Array<FacilityType> = [];
    loadState: DataState<FacilityListItem> = DataState.init();
    saveState: DataState<void> = DataState.init();
    logoUploadState: DataState<void> = DataState.init();
    form = new FieldsController();

    // Fields
    name!: FieldState<string>;
    type!: FieldState<FacilityType | null>;
    phone!: FieldState<string>;
    email!: FieldState<string>;
    website!: FieldState<string>;

    addressLine1!: FieldState<string>;
    addressLandmark!: FieldState<string>;
    city!: FieldState<string>;
    state!: FieldState<string>;
    country!: FieldState<string>;
    pincode!: FieldState<string>;

    branchLogo: string | null = null;
    selectedFile: File | null = null;

    constructor(t: TFunction, facilityId: string, branchId: string) {
        this.t = t;
        this.facilityId = facilityId;
        this.branchId = branchId;

        makeObservable(this, {
            facilityTypes: observable,
            loadState: observable.ref,
            saveState: observable.ref,
            logoUploadState: observable.ref,
            branchLogo: observable,
            selectedFile: observable.ref,
        });

        this.initFields();
        this.loadFacilityTypes();
        this.loadBranchDetails();
    }

    initFields() {
        this.name = this.form.field<string>("name", "", {
            validator: (val: string) => facilityValidations.validateFacilityName({ value: val }),
        });
        this.type = this.form.field<FacilityType | null>("type", null, {
            validator: (val: FacilityType | null) =>
                facilityValidations.validateFacilityType({ value: val ? val.value : undefined }),
        });
        this.phone = this.form.field<string>("phone", "", {
            validator: (val: string) =>
                facilityValidations.validateContactNumber({ value: val, required: true }),
        });
        this.email = this.form.field<string>("email", "", {
            validator: (val: string) =>
                facilityValidations.validateFacilityEmail({ value: val, required: false }),
        });
        this.website = this.form.field<string>("website", "", {
            validator: (val: string) =>
                facilityValidations.validateWebsite({ value: val, required: false }),
        });

        this.addressLine1 = this.form.field<string>("addressLine1", "", {
            validator: (val: string) => facilityValidations.validateAddressLine1({ value: val }),
        });
        this.addressLandmark = this.form.field<string>("addressLandmark", "", {
            validator: (val: string) => null,
        });
        this.city = this.form.field<string>("city", "", {
            validator: (val: string) => facilityValidations.validateCity({ value: val }),
        });
        this.state = this.form.field<string>("state", "", {
            validator: (val: string) => facilityValidations.validateState({ value: val }),
        });
        this.country = this.form.field<string>("country", "", {
            validator: (val: string) => facilityValidations.validateCountry({ value: val }),
        });
        this.pincode = this.form.field<string>("pincode", "", {
            validator: (val: string) => facilityValidations.validatePincode({ value: val }),
        });
    }

    async loadFacilityTypes() {
        try {
            const types = (await getFacilityTypeOptions()).getOrThrow();
            runInAction(() => {
                this.facilityTypes = types;
            });
        } catch (error) {
            logger.error("loadFacilityTypes failed:", error);
        }
    }

    async loadBranchDetails() {
        runInAction(() => {
            this.loadState = DataState.loading();
        });

        try {
            const res = await getBranchById(this.facilityId, this.branchId);
            const branch = res.getOrThrow();

            runInAction(() => {
                this.loadState = DataState.data(branch);
                this.branchLogo = branch.branchLogo;

                // Populate form fields
                this.name.set(branch.branchName);
                const matchingType = this.facilityTypes.find((t) => t.value === branch.branchType);
                this.type.set(matchingType || null);
                this.phone.set(branch.branchContactNumber);
                this.email.set(branch.branchEmail || "");
                this.website.set(branch.branchWebsite || "");
                this.addressLine1.set(branch.branchAddressLine1);
                this.addressLandmark.set(branch.branchAddressLandmark || "");
                this.city.set(branch.branchCity);
                this.state.set(branch.branchState);
                this.country.set(branch.branchCountry);
                this.pincode.set(branch.branchPincode);
            });
        } catch (error) {
            const appError = toAppError(error);
            runInAction(() => {
                this.loadState = DataState.error(appError);
            });
            errorToast(appError.message, {
                description: appError.description,
            });
        }
    }

    buildReq() {
        return FacilityUpdateReqSchema.parse({
            branchName: this.name.value,
            branchType: this.type.value!.value,
            branchContactNumber: this.phone.value,
            branchEmail: this.email.value,
            branchWebsite: this.website.value,
            branchAddressLine1: this.addressLine1.value,
            branchAddressLandmark: this.addressLandmark.value,
            branchCity: this.city.value,
            branchState: this.state.value,
            branchCountry: this.country.value,
            branchPincode: this.pincode.value,
            facilityId: this.facilityId,
        });
    }

    async update() {
        let toastId;
        try {
            // validate form before submitting
            this.form.touchAll();
            if (!this.form.validateForm()) {
                errorToast(
                    this.t("facilitySettings.status.save.fixErrors") || "Please fix errors before saving."
                );
                return;
            }
            toastId = loadingToast(
                this.t("facilitySettings.status.save.loading", {
                    ns: facilityMgmtNamespace,
                })
            );

            runInAction(() => {
                this.saveState = DataState.loading();
            });

            const res = await updateBranch(this.facilityId, this.branchId, this.buildReq());
            res.getOrThrow();

            runInAction(() => {
                this.saveState = DataState.data(undefined);
            });

            successToast(
                this.t("facilitySettings.status.save.success", {
                    ns: facilityMgmtNamespace,
                }),
                { id: toastId }
            );
        } catch (error) {
            const appError = toAppError(error);
            runInAction(() => {
                this.saveState = DataState.error(appError);
            });
            errorToast(appError.message, { id: toastId });
        }
    }

    async updateBranchLogo(file: File | null) {
        let toastId: ToastId | undefined;
        try {
            toastId = loadingToast(
                this.t("facilitySettings.logo.upload.loading", { ns: facilityMgmtNamespace })
            );
            runInAction(() => {
                this.logoUploadState = DataState.loading();
                this.selectedFile = file;
            });

            const res = await uploadBranchLogo(this.facilityId, this.branchId, file);
            const updatedBranch = res.getOrThrow() as any;

            runInAction(() => {
                this.logoUploadState = DataState.data(undefined);
                const newLogo = updatedBranch.branchLogo ??
                    updatedBranch.logoUrl ??
                    updatedBranch.data?.branchLogo ??
                    updatedBranch.data?.logoUrl;

                if (file === null) {
                    this.branchLogo = null;
                } else if (newLogo) {
                    this.branchLogo = newLogo;
                }
                this.selectedFile = null;
            });

            successToast(
                this.t("facilitySettings.logo.upload.success", { ns: facilityMgmtNamespace }),
                { id: toastId }
            );
        } catch (error) {
            logger.error("updateBranchLogo failed:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.logoUploadState = DataState.error(appError);
                this.selectedFile = null;
            });
            errorToast(appError.message, {
                description: appError.description,
                id: toastId,
            });
        }
    }
}

/* Context */
export const BranchUpdateContext = createContext<BranchUpdateStore | null>(null);

export const useBranchUpdateStore = () => {
    const store = useContext(BranchUpdateContext);
    if (!store) {
        throw new Error("useBranchUpdateStore must be used within provider");
    }
    return store;
};
