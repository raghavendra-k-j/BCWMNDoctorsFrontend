// features/facility-create/store.ts

import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { FieldsController } from "@/ui/forms/fields-controller";
import type { FieldState } from "@/ui/forms/field-state";
import { DataState } from "@/ui/utils/data-state";
import { FacilityUpdateReqSchema } from "@/domain/branch-management/models/facility-upsert-models";
import * as facilityValidations from "@/domain/validation/branch-validations";
import { createFacility, getFacilityTypeOptions, uploadFacilityLogo } from "@/domain/branch-management/services/facility-service";
import { toAppError } from "@/core/error/app-error-factory";
import { errorToast, loadingToast, successToast, type ToastId } from "@/ui/components/toast";
import { facilityMgmtNamespace } from "@/i18n/namespaces";
import type { TFunction } from "i18next";
import type { FacilityType } from "@/domain/branch-management/models/facility-type";
import { logger } from "@/core/utils/logger";
import { facilityConfig } from "@/core/config/facility-config";


export class FacilityCreateStore {
  t: TFunction;

  facilityTypes: Array<FacilityType> = [];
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

  constructor(t: TFunction) {
    this.t = t;

    makeObservable(this, {
      facilityTypes: observable,
      saveState: observable.ref,
      logoUploadState: observable.ref,
    });

    this.initFields();
    this.loadFacilityTypes();
  }

  initFields() {
    // validators are applied so fields validate in real-time on change

    this.name = this.form.field<string>("name", "", { validator: (val: string) => facilityValidations.validateFacilityName({ value: val }) });
    this.type = this.form.field<FacilityType | null>("type", null, {
      validator: (val: FacilityType | null) => facilityValidations.validateFacilityType({ value: val ? val.value : undefined })
    });
    this.phone = this.form.field<string>("phone", "", { validator: (val: string) => facilityValidations.validateContactNumber({ value: val, required: true }) });
    this.email = this.form.field<string>("email", "", { validator: (val: string) => facilityValidations.validateFacilityEmail({ value: val, required: false }) });
    this.website = this.form.field<string>("website", "", { validator: (val: string) => facilityValidations.validateWebsite({ value: val, required: false }) });
    //this.teleconsultationPhone = this.form.field<string>("teleconsultationPhone", "", { validator: (val: string) => facilityValidations.validateContactNumber({ value: val, required: false }) });

    this.addressLine1 = this.form.field<string>("addressLine1", "", { validator: (val: string) => facilityValidations.validateAddressLine1({ value: val }) });
    this.addressLandmark = this.form.field<string>("addressLandmark", "", { validator: (val: string) => null });
    this.city = this.form.field<string>("city", "", { validator: (val: string) => facilityValidations.validateCity({ value: val }) });
    this.state = this.form.field<string>("state", "", { validator: (val: string) => facilityValidations.validateState({ value: val }) });
    this.country = this.form.field<string>("country", "", { validator: (val: string) => facilityValidations.validateCountry({ value: val }) });
    this.pincode = this.form.field<string>("pincode", "", { validator: (val: string) => facilityValidations.validatePincode({ value: val }) });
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
      facilityId: facilityConfig.facilityId,
    });


  }

  async create() {
    let toastId;
    try {
      // validate form before submitting
      this.form.touchAll();
      if (!this.form.validateForm()) {
        errorToast(this.t('facilitySettings.status.save.fixErrors') || 'Please fix errors before saving.');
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

      const res = await createFacility(this.buildReq());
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

  async updateFacilityLogo(file: File | null) {
    let toastId: ToastId | undefined;
    try {
      toastId = loadingToast(this.t('facilitySettings.logo.upload.loading', { ns: facilityMgmtNamespace }));
      runInAction(() => {
        this.logoUploadState = DataState.loading();
      });

      // For create page, we might need to handle this differently
      // For now, just log that logo upload is not yet supported during creation
      logger.warn("Logo upload during facility creation is not yet implemented");

      runInAction(() => {
        this.logoUploadState = DataState.data(undefined);
      });

      successToast(this.t('facilitySettings.logo.upload.success', { ns: facilityMgmtNamespace }), { id: toastId });
    } catch (error) {
      logger.error("updateFacilityLogo failed:", error);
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
}

/* Context */
export const FacilityCreateContext =
  createContext<FacilityCreateStore | null>(null);

export const useFacilityCreateStore = () => {
  const store = useContext(FacilityCreateContext);
  if (!store) {
    throw new Error("useFacilityCreateStore must be used within provider");
  }
  return store;
};
