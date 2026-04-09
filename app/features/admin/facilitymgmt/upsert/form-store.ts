import type { FacilityDetails } from "@/domain/facilitymgmt/models/facility-details";
import type { CreateFacilityReq, UpsertFacilityReq } from "@/domain/facilitymgmt/models/facility-models";
import { CreateFacilityReqSchema, UpsertFacilityReqSchema } from "@/domain/facilitymgmt/models/facility-models";
import { FacilityType } from "@/domain/facilitymgmt/models/facility-type";
import { buildEmailValidator, buildNotNullValidator, buildPasswordValidator, buildPhoneValidator, buildPincodeValidator, buildStringValidator, buildWebsiteValidator } from "@/domain/validation/common-validations";
import { baseNamespace, facilityMgmtNamespace } from "@/i18n/namespaces";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { makeObservable, observable, runInAction } from "mobx";
import type { FacilityUpsertStore } from "./store";

//#region Types
// Code Review: COMPLETED
export type FacilityFormStoreParams = {
    parentStore: FacilityUpsertStore;
};
//#endregion

//#region Store
// Code Review: COMPLETED
export class FacilityFormStore {
    parentStore: FacilityUpsertStore;
    form = new FieldsController();

    // Logo State
    pendingLogo: File | null = null;
    isLogoRemoved: boolean = false;

    // General
    name!: FieldState<string>;
    brandName!: FieldState<string>;
    type!: FieldState<FacilityType | null>;
    abbrevation!: FieldState<string>;
    printableName!: FieldState<string>;
    contactNumber!: FieldState<string>;
    email!: FieldState<string>;
    website!: FieldState<string>;
    teleconsultationPhone!: FieldState<string>;

    // Address
    addressLine1!: FieldState<string>;
    addressLandmark!: FieldState<string>;
    city!: FieldState<string>;
    state!: FieldState<string>;
    country!: FieldState<string>;
    pincode!: FieldState<string>;

    // Admin Setup (Create Mode Only)
    adminEmail!: FieldState<string>;
    adminPhone!: FieldState<string>;
    adminPassword!: FieldState<string>;

    constructor(props: FacilityFormStoreParams) {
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
                label: this.t("facilityFields.name.label", { ns: facilityMgmtNamespace }),
                required: () => true,
                maxLength: this.parentStore.upsertPolicy.nameMaxLength,
            }),
        });
        this.brandName = this.form.field<string>("brandName", "", {
            validator: buildStringValidator({
                label: this.t("facilityFields.brandName.label", { ns: facilityMgmtNamespace }),
                required: () => true,
                minLength: 1, // Assuming min 1, adjust if policy has
                maxLength: this.parentStore.upsertPolicy.brandNameMaxLength,
            }),
        });
        this.type = this.form.field<FacilityType | null>("type", null, {
            validator: buildNotNullValidator<FacilityType>(
                this.t("facilityFields.type.label", { ns: facilityMgmtNamespace }) + " is required"
            ),
        });
        this.abbrevation = this.form.field<string>("abbrevation", "", {
            validator: buildStringValidator({
                label: this.t("facilityFields.abbrevation.label", { ns: facilityMgmtNamespace }),
                required: () => false,
                maxLength: this.parentStore.upsertPolicy.abbrevationMaxLength,
            }),
        });
        this.printableName = this.form.field<string>("printableName", "", {
            validator: buildStringValidator({
                label: this.t("facilityFields.printableName.label", { ns: facilityMgmtNamespace }),
                required: () => true,
                minLength: 1,
                maxLength: this.parentStore.upsertPolicy.printableNameMaxLength,
            }),
        });
        this.contactNumber = this.form.field<string>("contactNumber", "", {
            validator: buildPhoneValidator({
                label: this.t("contactFields.phone.label", { ns: baseNamespace }),
                required: () => true,
            }),
        });
        this.email = this.form.field<string>("email", "", {
            validator: buildEmailValidator({
                label: this.t("contactFields.email.label", { ns: baseNamespace }),
                required: () => true,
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
        this.teleconsultationPhone = this.form.field<string>("teleconsultationPhone", "", {
            validator: buildPhoneValidator({
                label: this.t("facilityFields.teleconsultationPhone.label", { ns: facilityMgmtNamespace }),
                required: () => true,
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

        // Admin Setup Fields
        this.adminEmail = this.form.field<string>("adminEmail", "", {
            validator: buildEmailValidator({
                label: this.t("facilityCreate.adminEmail.label", { ns: facilityMgmtNamespace }),
                required: () => true,
            }),
        });
        this.adminPhone = this.form.field<string>("adminPhone", "", {
            validator: buildPhoneValidator({
                label: this.t("facilityCreate.adminPhone.label", { ns: facilityMgmtNamespace }),
                required: () => true,
            }),
        });

        // Admin Password Field (Create Mode Only)
        if (this.parentStore.isCreateMode) {
            this.adminPassword = this.form.field<string>("adminPassword", "", {
                validator: buildPasswordValidator({
                    label: this.t("facilityCreate.adminPassword.label", { ns: facilityMgmtNamespace }),
                    required: () => true,
                }),
            });
        }
    }

    populateForm(facilityDetails: FacilityDetails | null) {
        // Reset logo state
        runInAction(() => {
            this.pendingLogo = null;
            this.isLogoRemoved = false;
        });

        if (!facilityDetails) {
            this.form.captureInitialState();
            return;
        }

        // General Fields
        this.name.set(facilityDetails.name);
        this.brandName.set(facilityDetails.brandName);
        this.type.set(facilityDetails.type);
        this.abbrevation.set(facilityDetails.abbrevation || "");
        this.printableName.set(facilityDetails.printableName || "");
        this.contactNumber.set(facilityDetails.contactNumber || "");
        this.email.set(facilityDetails.email || "");
        this.website.set(facilityDetails.website || "");
        this.teleconsultationPhone.set(facilityDetails.teleconsultationPhone || "");

        // Address Fields
        this.addressLine1.set(facilityDetails.addressLine1);
        this.addressLandmark.set(facilityDetails.addressLandmark || "");
        this.city.set(facilityDetails.city);
        this.state.set(facilityDetails.state);
        this.country.set(facilityDetails.country);
        this.pincode.set(facilityDetails.pincode);

        // Admin Setup Fields (if available in details)
        if (facilityDetails.adminEmail) this.adminEmail.set(facilityDetails.adminEmail);
        if (facilityDetails.adminPhone) this.adminPhone.set(facilityDetails.adminPhone);

        this.form.captureInitialState();
    }
    //#endregion

    //#region Request Generation
    getUpsertRequest(): UpsertFacilityReq {
        const rawReq = {
            name: this.name.value,
            brandName: this.brandName.value,
            type: this.type.value?.value,
            abbrevation: this.abbrevation.value || null,
            printableName: this.printableName.value || null,
            addressLine1: this.addressLine1.value,
            addressLandmark: this.addressLandmark.value || null,
            city: this.city.value,
            state: this.state.value,
            pincode: this.pincode.value,
            country: this.country.value,
            contactNumber: this.contactNumber.value,
            website: this.website.value || null,
            email: this.email.value,
            teleconsultationPhone: this.teleconsultationPhone.value,
            adminEmail: this.adminEmail.value,
            adminPhone: this.adminPhone.value,
        };
        return UpsertFacilityReqSchema.parse(rawReq);
    }

    getCreateRequest(): CreateFacilityReq {
        const upsertReq = this.getUpsertRequest();
        const rawReq = {
            ...upsertReq,
            superAdminPassword: "Test@123",
            adminEmail: this.adminEmail.value,
            adminPhone: this.adminPhone.value,
            adminPassword: this.adminPassword.value,
        };
        return CreateFacilityReqSchema.parse(rawReq);
    }
    //#endregion
}
//#endregion