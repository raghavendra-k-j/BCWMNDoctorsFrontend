import { facilityConfig } from "@/core/config/facility-config";
import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { FacilityDetails } from "@/domain/facilitymgmt/models/facility-details";
import type { FacilityType } from "@/domain/facilitymgmt/models/facility-type";
import { FacilityUpdateReqSchema } from "@/domain/facilitymgmt/models/facility-upsert-models";
import { getFacilityDetailsById, getFacilityTypeOptions, updateFacilityDetails, uploadFacilityLogo } from "@/domain/facilitymgmt/services/facility-service";
import type { SessionStore } from "@/features/session/store";
import { facilityMgmtNamespace } from "@/i18n/namespaces";
import { errorToast, loadingToast, successToast, type ToastId } from "@/ui/components/toast";
import type { FieldState } from "@/ui/forms/field-state";
import { FieldsController } from "@/ui/forms/fields-controller";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from "i18next";
import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";

//region Context and Hook
export const FacilitySettingsContext = createContext<FacilitySettingsStore | null>(null);
export const useFacilitySettingsStore = () => {
    const store = useContext(FacilitySettingsContext);
    if (!store) {
        throw new Error("useFacilitySettingsStore must be used within a FacilitySettingsContext.Provider");
    }
    return store;
};
//endregion

export type FacilitySettingsStoreProps = {
    sessionStore: SessionStore;
    t: TFunction;
    facilityId?: string;
}
//endregion


//region Store
export class FacilitySettingsStore {

    sessionStore: SessionStore;
    t: TFunction;
    facilityId: string;

    facilityTypes: Array<FacilityType> = [];
    _facilityDetails: FacilityDetails | null = null;
    initDataState: DataState<void> = DataState.init();
    saveState: DataState<void> = DataState.init();
    logoUploadState: DataState<void> = DataState.init();
    
    // View/Edit mode
    isEditMode: boolean = false;

    // Form
    form = new FieldsController();

    name!: FieldState<string>;
    type!: FieldState<FacilityType | null>;
    phone!: FieldState<string>;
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


    constructor(props: FacilitySettingsStoreProps) {
        this.sessionStore = props.sessionStore;
        this.t = props.t;
        this.facilityId = props.facilityId ?? facilityConfig.facilityId.toString();
        makeObservable(this, {
            _facilityDetails: observable.ref,
            initDataState: observable.ref,
            saveState: observable.ref,
            logoUploadState: observable.ref,
            isEditMode: observable,
        });
        this.initializeFormFields();
    }

    //region Form Fields
    initializeFormFields() {
        this.name = this.form.field<string>("name", "", {});
        this.type = this.form.field<FacilityType | null>("type", null, {});
        this.phone = this.form.field<string>("phone", "", {});
        this.email = this.form.field<string>("email", "", {});
        this.website = this.form.field<string>("website", "", {});
        this.teleconsultationPhone = this.form.field<string>("teleconsultationPhone", "", {});

        this.addressLine1 = this.form.field<string>("addressLine1", "", {});
        this.addressLandmark = this.form.field<string>("addressLandmark", "", {});
        this.city = this.form.field<string>("city", "", {});
        this.state = this.form.field<string>("state", "", {});
        this.country = this.form.field<string>("country", "", {});
        this.pincode = this.form.field<string>("pincode", "", {});
    }
    //endregion

    //region View/Edit Mode
    enterEditMode() {
        runInAction(() => {
            this.isEditMode = true;
        });
    }

    exitEditMode() {
        runInAction(() => {
            this.isEditMode = false;
        });
    }

    cancelEdit() {
        // Restore original values
        this.populateFormData();
        this.exitEditMode();
    }
    //endregion


    //region Init Data
    get facilityDetails(): FacilityDetails {
        return this._facilityDetails!;
    }

    async loadFacilityData() {
        try {
            runInAction(() => {
                this.initDataState = DataState.loading();
            });
            this.facilityTypes = (await getFacilityTypeOptions()).getOrThrow();
            this._facilityDetails = (await getFacilityDetailsById(this.facilityId)).getOrThrow();
            runInAction(() => {
                this.initDataState = DataState.data(undefined);
            });
            this.populateFormData();
        }
        catch (error) {
            logger.error("loadFacilityData failed:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.initDataState = DataState.error(appError);
            });
        }
    }

    populateFormData() {
        this.name.set(this.facilityDetails.name);
        const facilityType = this.facilityTypes.find(ft => ft.value === this.facilityDetails.type);
        this.type.set(facilityType || null);
        this.phone.set(this.facilityDetails.phone);
        this.email.set(this.facilityDetails.email || "");
        this.website.set(this.facilityDetails.website || "");
        this.teleconsultationPhone.set(this.facilityDetails.teleconsultationPhone || "");
        this.addressLine1.set(this.facilityDetails.addressLine1);
        this.addressLandmark.set(this.facilityDetails.addressLandmark || "");
        this.city.set(this.facilityDetails.city);
        this.state.set(this.facilityDetails.state);
        this.country.set(this.facilityDetails.country);
        this.pincode.set(this.facilityDetails.pincode);
    }
    //endregion


    //region Save
    upsertFacilityReq() {
        const rawData = {
            name: this.name.value,
            type: this.type.value!.value,
            phone: this.phone.value,
            email: this.email.value,
            website: this.website.value,
            teleconsultationPhone: this.teleconsultationPhone.value,
            addressLine1: this.addressLine1.value,
            addressLandmark: this.addressLandmark.value,
            city: this.city.value,
            state: this.state.value,
            country: this.country.value,
            pincode: this.pincode.value,
        };
        return FacilityUpdateReqSchema.parse(rawData);
    }

    async saveFacilityDetails() {
        let toastId: ToastId | undefined;
        try {
            toastId = loadingToast(this.t('facilitySettings.status.save.loading', { ns: facilityMgmtNamespace }));
            runInAction(() => {
                this.saveState = DataState.loading();
            });
            const facilityDetails = (await updateFacilityDetails(this.facilityDetails.facilityId, this.upsertFacilityReq())).getOrThrow();
            runInAction(() => {
                this._facilityDetails = facilityDetails;
                this.saveState = DataState.data(undefined);
            });
            successToast(this.t('facilitySettings.status.save.success', { ns: facilityMgmtNamespace }), { id: toastId });
            this.exitEditMode();
        }
        catch (error) {
            logger.error("saveFacilityDetails failed:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.saveState = DataState.error(appError);
            });
            errorToast(appError.message, {
                description: appError.description,
                id: toastId
            });
        }
    }
    //endregion


    //region Logo Upload
    async updateFacilityLogo(file: File | null) {
        let toastId: ToastId | undefined;
        try {
            toastId = loadingToast(this.t('facilitySettings.logo.upload.loading', { ns: facilityMgmtNamespace }));
            runInAction(() => {
                this.logoUploadState = DataState.loading();
            });
            const facilityDetails = (await uploadFacilityLogo(this.facilityDetails.facilityId, file)).getOrThrow();
            runInAction(() => {
                this._facilityDetails = facilityDetails;
                this.logoUploadState = DataState.data(undefined);
            });
            successToast(this.t('facilitySettings.logo.upload.success', { ns: facilityMgmtNamespace }), { id: toastId });
        }
        catch (error) {
            logger.error("uploadFacilityLogo failed:", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.logoUploadState = DataState.error(appError);
            });
            errorToast(appError.message, {
                description: appError.description,
                id: toastId
            });
        }
    }
    //endregion

}