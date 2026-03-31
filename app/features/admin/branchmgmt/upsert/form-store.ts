import type { BranchDetails } from "@/domain/facilitymgmt/models/branch-details";
import type { BranchUpsertReq } from "@/domain/facilitymgmt/models/branch-models";
import { BranchUpsertReqSchema } from "@/domain/facilitymgmt/models/branch-models";
import { BranchType } from "@/domain/facilitymgmt/models/branch-type";
import { buildEmailValidator, buildNotNullValidator, buildPhoneValidator, buildPincodeValidator, buildStringValidator, buildWebsiteValidator } from "@/domain/validation/common-validations";
import { baseNamespace, facilityMgmtNamespace } from "@/i18n/namespaces";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { makeObservable, observable, runInAction } from "mobx";
import type { BranchUpsertStore } from "./store";

//#region Types
// Code Review: COMPLETED
export type BranchFormStoreParams = {
    parentStore: BranchUpsertStore;
};
//#endregion

//#region Store
// Code Review: COMPLETED
export class BranchFormStore {
    parentStore: BranchUpsertStore;
    form = new FieldsController();

    // Logo State
    pendingLogo: File | null = null;
    isLogoRemoved: boolean = false;

    // General
    name!: FieldState<string>;
    type!: FieldState<BranchType | null>;
    contactNumber!: FieldState<string>;
    email!: FieldState<string>;
    website!: FieldState<string>;

    // Address
    addressLine1!: FieldState<string>;
    addressLandmark!: FieldState<string>;
    city!: FieldState<string>;
    state!: FieldState<string>;
    country!: FieldState<string>;
    pincode!: FieldState<string>;

    constructor(props: BranchFormStoreParams) {
        this.parentStore = props.parentStore;
        makeObservable(this, {
            pendingLogo: observable.ref,
            isLogoRemoved: observable,
        });
    }

    //#region Helpers & Status
    get t() {
        return this.parentStore.t;
    }

    get hasUnsavedChanges(): boolean {
        return this.form.hasChanges || this.pendingLogo !== null || this.isLogoRemoved;
    }
    //#endregion

    //#region Logo Actions
    setLogo(file: File) {
        runInAction(() => {
            this.pendingLogo = file;
            this.isLogoRemoved = false;
        });
    }

    removeLogo() {
        runInAction(() => {
            this.pendingLogo = null;
            this.isLogoRemoved = true;
        });
    }

    clearPendingLogo() {
        runInAction(() => {
            this.pendingLogo = null;
        });
    }
    //#endregion

    //#region Form Lifecycle
    initFields() {
        // General Fields
        this.name = this.form.field<string>("name", "", {
            validator: buildStringValidator({
                label: this.t("branchFields.name.label", { ns: facilityMgmtNamespace }),
                required: () => true,
                minLength: this.parentStore.upsertPolicy.nameMinLength,
                maxLength: this.parentStore.upsertPolicy.nameMaxLength,
            }),
        });
        this.type = this.form.field<BranchType | null>("type", null, {
            validator: buildNotNullValidator<BranchType>(
                this.t("branchFields.type.label", { ns: facilityMgmtNamespace }) + " is required"
            ),
        });
        this.contactNumber = this.form.field<string>("contactNumber", "", {
            validator: buildPhoneValidator({
                label: this.t("contactFields.phone.label", { ns: baseNamespace }),
                required: () => false,
            }),
        });
        this.email = this.form.field<string>("email", "", {
            validator: buildEmailValidator({
                label: this.t("contactFields.email.label", { ns: baseNamespace }),
                required: () => false,
            }),
        });
        this.website = this.form.field<string>("website", "", {
            validator: buildWebsiteValidator({
                label: this.t("contactFields.website.label", { ns: baseNamespace }),
                required: () => false,
                minLength: this.parentStore.upsertPolicy.commonFormPolicy.contactDetailsPolicy.websiteMinLength,
                maxLength: this.parentStore.upsertPolicy.commonFormPolicy.contactDetailsPolicy.websiteMaxLength,
            }),
        });

        // Address Fields
        this.addressLine1 = this.form.field<string>("addressLine1", "", {
            validator: buildStringValidator({
                label: this.t("addressFields.line1.label", { ns: baseNamespace }),
                required: () => true,
                minLength: this.parentStore.upsertPolicy.commonFormPolicy.addressPolicy.addressLine1MinLength,
                maxLength: this.parentStore.upsertPolicy.commonFormPolicy.addressPolicy.addressLine1MaxLength,
            }),
        });
        this.addressLandmark = this.form.field<string>("addressLandmark", "", {
            validator: buildStringValidator({
                label: this.t("addressFields.line2.label", { ns: baseNamespace }),
                required: () => false,
                minLength: this.parentStore.upsertPolicy.commonFormPolicy.addressPolicy.addressLandmarkMinLength,
                maxLength: this.parentStore.upsertPolicy.commonFormPolicy.addressPolicy.addressLandmarkMaxLength,
            }),
        });
        this.city = this.form.field<string>("city", "", {
            validator: buildStringValidator({
                label: this.t("addressFields.city.label", { ns: baseNamespace }),
                required: () => true,
                minLength: this.parentStore.upsertPolicy.commonFormPolicy.addressPolicy.cityMinLength,
                maxLength: this.parentStore.upsertPolicy.commonFormPolicy.addressPolicy.cityMaxLength,
            }),
        });
        this.state = this.form.field<string>("state", "", {
            validator: buildStringValidator({
                label: this.t("addressFields.state.label", { ns: baseNamespace }),
                required: () => true,
                minLength: this.parentStore.upsertPolicy.commonFormPolicy.addressPolicy.stateMinLength,
                maxLength: this.parentStore.upsertPolicy.commonFormPolicy.addressPolicy.stateMaxLength,
            }),
        });
        this.country = this.form.field<string>("country", "", {
            validator: buildStringValidator({
                label: this.t("addressFields.country.label", { ns: baseNamespace }),
                required: () => true,
                minLength: this.parentStore.upsertPolicy.commonFormPolicy.addressPolicy.countryMinLength,
                maxLength: this.parentStore.upsertPolicy.commonFormPolicy.addressPolicy.countryMaxLength,
            }),
        });
        this.pincode = this.form.field<string>("pincode", "", {
            validator: buildPincodeValidator({
                label: this.t("addressFields.pincode.label", { ns: baseNamespace }),
                required: () => true,
                minLength: this.parentStore.upsertPolicy.commonFormPolicy.addressPolicy.pincodeMinLength,
                maxLength: this.parentStore.upsertPolicy.commonFormPolicy.addressPolicy.pincodeMaxLength,
            }),
        });
    }

    populateForm(branchDetails: BranchDetails | null) {
        // Reset logo state
        runInAction(() => {
            this.pendingLogo = null;
            this.isLogoRemoved = false;
        });

        if (!branchDetails) {
            this.form.captureInitialState();
            return;
        }

        // General Fields
        this.name.set(branchDetails.name);
        this.type.set(branchDetails.type);
        this.contactNumber.set(branchDetails.contactNumber || "");
        this.email.set(branchDetails.email || "");
        this.website.set(branchDetails.website || "");

        // Address Fields
        this.addressLine1.set(branchDetails.addressLine1);
        this.addressLandmark.set(branchDetails.addressLandmark || "");
        this.city.set(branchDetails.city);
        this.state.set(branchDetails.state);
        this.country.set(branchDetails.country);
        this.pincode.set(branchDetails.pincode);

        this.form.captureInitialState();
    }
    //#endregion

    //#region Request Generation
    getUpsertRequest(): BranchUpsertReq {
        const rawReq = {
            type: this.type.value?.value,
            name: this.name.value,
            addressLine1: this.addressLine1.value,
            addressLandmark: this.addressLandmark.value || null,
            city: this.city.value,
            state: this.state.value,
            pincode: this.pincode.value,
            country: this.country.value,
            contactNumber: this.contactNumber.value || null,
            website: this.website.value || null,
            email: this.email.value || null,
        };
        return BranchUpsertReqSchema.parse(rawReq);
    }
    //#endregion
}
//#endregion
