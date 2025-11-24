import { facilityConfig } from "@/core/config/facility-config";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { FacilityType } from "@/domain/common/models/facilitytypes";
import type { FacilityDetails } from "@/domain/facilitymgmt/models/facility-details";
import { parseFacilityUpdateReq, type FacilityUpdateReq } from "@/domain/facilitymgmt/models/facility-upsert-models";
import { getFacilityTypeOptions, updateFacilityDetails, uploadFacilityLogo } from "@/domain/facilitymgmt/services/facility-service";
import { buildAddressLine1Validator, buildAddressLine2Validator, buildCityValidator, buildCountryValidator, buildEmailValidator, buildNotNullValidator, buildPhoneValidator, buildPincodeValidator, buildStateValidator, buildStringValidator } from "@/domain/validation/common-validations";
import { commonNamespace, facilityMgmtNamespace } from "@/i18n/namespaces";
import { toast } from "@/ui/components/toast";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { runInAction } from "mobx";
import { createContext, useContext } from "react";
import type { FacilitySettingsStore } from "../settings/store";
import { SettingsViewMode } from "../settings/store";

//region Context and Hook
export const FacilitySettingsEditContext = createContext<FacilitySettingsEditStore | null>(null);
export const useFacilitySettingsEditStore = (): FacilitySettingsEditStore => {
    const store = useContext(FacilitySettingsEditContext);
    if (!store) {
        throw new Error("useFacilitySettingsEditStore must be used within FacilitySettingsEditContext.Provider");
    }
    return store;
}
//endregion


//region Type
export type FacilitySettingsEditStoreProps = {
    parentStore: FacilitySettingsStore;
    t: TFunction;
}
//endregion


//region Store
export class FacilitySettingsEditStore {

    parentStore: FacilitySettingsStore;
    t: TFunction;

    
    initDataLoadState: DataState<void> = DataState.init();
    facilityTypeOptions: FacilityType[] = [];
    saveState: DataState<void> = DataState.init();
    uploadLogoState: DataState<void> = DataState.init();


    
    form: FieldsController;

    
    name!: FieldState<string>;
    type!: FieldState<FacilityType | null>;
    phone!: FieldState<string>;
    email!: FieldState<string>;
    website!: FieldState<string>;
    addressLine1!: FieldState<string>;
    addressLine2!: FieldState<string>;
    city!: FieldState<string>;
    state!: FieldState<string>;
    pincode!: FieldState<string>;
    country!: FieldState<string>;



    //region Constructor
    constructor(props: FacilitySettingsEditStoreProps) {
        this.parentStore = props.parentStore;
        this.t = props.t;
        this.form = new FieldsController();
        this.initFormFields();
        
    }
    //endregion

    //region Form Field Initialization
    initFormFields() {
        const t = this.t;
        this.name = this.form.field<string>("name", "", {
            validator: buildStringValidator({ label: t('field_facility_name_label', { ns: facilityMgmtNamespace }) })
        });
        this.type = this.form.field<FacilityType | null>("type", null, {
            validator: buildNotNullValidator(t('field_facility_type_label', { ns: facilityMgmtNamespace }))
        });
        this.phone = this.form.field<string>("phone", "", {
            validator: buildPhoneValidator({ label: t('field_phone_label', { ns: facilityMgmtNamespace }) })
        });
        this.email = this.form.field<string>("email", "", {
            validator: buildEmailValidator({ label: t('field_email_label', { ns: facilityMgmtNamespace }), required: () => false })
        });
        this.website = this.form.field<string>("website", "", {
            validator: buildStringValidator({ label: t('field_website_label', { ns: facilityMgmtNamespace }), required: () => false })
        });
        this.addressLine1 = this.form.field<string>("addressLine1", "", {
            validator: buildAddressLine1Validator({ label: t('field_address_line1_label', { ns: facilityMgmtNamespace }) })
        });
        this.addressLine2 = this.form.field<string>("addressLine2", "", {
            validator: buildAddressLine2Validator({ label: t('field_address_line2_label', { ns: facilityMgmtNamespace }), required: () => false })
        });
        this.city = this.form.field<string>("city", "", {
            validator: buildCityValidator()
        });
        this.state = this.form.field<string>("state", "", {
            validator: buildStateValidator()
        });
        this.country = this.form.field<string>("country", "", {
            validator: buildCountryValidator()
        });
        this.pincode = this.form.field<string>("pincode", "", {
            validator: buildPincodeValidator()
        });
    }
    //endregion


    //region Populate Form Fields
    populateFormFromParent() {
        const facilityDetails = (this.parentStore as any)._facilityDetails;
        if (!facilityDetails) {
            return;
        }
        this.name.set(facilityDetails.name);
        const facilityType = this.facilityTypeOptions.find(ft => ft.value === facilityDetails.type) || null;
        this.type.set(facilityType);
        this.phone.set(facilityDetails.phone);
        this.email.set(facilityDetails.email || "");
        this.website.set(facilityDetails.website || "");
        this.addressLine1.set(facilityDetails.addressLine1);
        this.addressLine2.set(facilityDetails.addressLandmark || "");
        this.city.set(facilityDetails.city);
        this.state.set(facilityDetails.state);
        this.pincode.set(facilityDetails.pincode);
        this.country.set(facilityDetails.country);
    }
    //endregion


    //region Build Save Request
    buildSaveRequest(): FacilityUpdateReq {
        let rawData = {
            name: this.name.value,
            type: this.type.value,
            phone: this.phone.value,
            email: this.email.value,
            website: this.website.value,
            addressLine1: this.addressLine1.value,
            addressLandmark: this.addressLine2.value,
            city: this.city.value,
            state: this.state.value,
            pincode: this.pincode.value,
            country: this.country.value,
        };
        return parseFacilityUpdateReq(rawData);
    }
    //endregion


    //region Save Facility Settings
    async saveFacilitySettings() {
        try {
            runInAction(() => {
                this.saveState = DataState.loading();
            });
            const isValid = this.form.validateForm();
            if (!isValid) {
                toast.error(this.t('form_validation_failed_message', { ns: commonNamespace }));
                return;
            }
            const req = this.buildSaveRequest();
            const updateRes = (await updateFacilityDetails(facilityConfig.facilityId.toString(), req)).getOrThrow();
            runInAction(() => {
                this.saveState = DataState.data(undefined);
                this.parentStore.setViewMode(SettingsViewMode.VIEW);
                this.parentStore.loadFacilityData();
            });
            toast.success(this.t('action_saved', { ns: commonNamespace }));
        }
        catch (error) {
            logger.error("Error saving facility settings:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.saveState = DataState.error(appError);
            });
        }
    }

    //region Init Data Loading
    async loadInitData() {
        try {
            runInAction(() => {
                this.initDataLoadState = DataState.loading();
            });
            this.facilityTypeOptions = (await getFacilityTypeOptions()).getOrThrow();
            runInAction(() => {
                this.initDataLoadState = DataState.data(undefined);
            });
        }
        catch (error) {
            logger.error("Error loading initial data for facility settings edit:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.initDataLoadState = DataState.error(appError);
            });
        }
    }
    //endregion


    //region Upload Logo
    async updateLogo(file: File | null) {
        let toastId: string | number | null = null;
        let loadingMessage, successMessage: string;
        if (file) {
            loadingMessage = this.t('uploading_logo', { ns: facilityMgmtNamespace });
            successMessage = this.t('logo_uploaded_success', { ns: facilityMgmtNamespace });
        }
        else {
            loadingMessage = this.t('removing_logo', { ns: facilityMgmtNamespace });
            successMessage = this.t('logo_removed_success', { ns: facilityMgmtNamespace });
        }
        try {
            runInAction(() => {
                this.uploadLogoState = DataState.loading();
            });
            toastId = toast.loading(loadingMessage);
            const res = (await uploadFacilityLogo(facilityConfig.facilityId.toString(), file)).getOrThrow();
            runInAction(() => {
                this.parentStore._facilityDetails = res;
                this.uploadLogoState = DataState.data(undefined);
            });
            toast.success(successMessage, { id: toastId! });
        }
        catch (error) {
            logger.error("Error uploading facility logo:", error);
            const appError = toAppError(error);
            runInAction(() => this.uploadLogoState = DataState.error(appError));
            toast.error(appError.message, {
                description: appError.description,
                id: toastId!,
            });
        }
    }
    //endregion

    //region Handle File Select
    async handleFileSelect(file: File | null) {
        await this.updateLogo(file);
    }
    //endregion

}