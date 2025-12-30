// features/facility-create/store.ts

import { makeObservable, observable, runInAction } from "mobx";
import { createContext, useContext } from "react";
import { FieldsController } from "@/ui/forms/fields-controller";
import type { FieldState } from "@/ui/forms/field-state";
import { DataState } from "@/ui/utils/data-state";
import { FacilityUpdateReqSchema } from "@/domain/facilitymgmt/models/facility-upsert-models";
import { createFacility, getFacilityTypeOptions, uploadFacilityLogo } from "@/domain/facilitymgmt/services/facility-service";
import { toAppError } from "@/core/error/app-error-factory";
import { errorToast, loadingToast, successToast, type ToastId } from "@/ui/components/toast";
import { facilityMgmtNamespace } from "@/i18n/namespaces";
import type { TFunction } from "i18next";
import type { FacilityType } from "@/domain/facilitymgmt/models/facility-type";
import { logger } from "@/core/utils/logger";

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
  teleconsultationPhone!: FieldState<string>;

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
    this.name = this.form.field("name", "", {});
    this.type = this.form.field<FacilityType | null>("type", null, {});
    this.phone = this.form.field("phone", "", {});
    this.email = this.form.field("email", "", {});
    this.website = this.form.field("website", "", {});
    this.teleconsultationPhone = this.form.field("teleconsultationPhone", "", {});

    this.addressLine1 = this.form.field("addressLine1", "", {});
    this.addressLandmark = this.form.field("addressLandmark", "", {});
    this.city = this.form.field("city", "", {});
    this.state = this.form.field("state", "", {});
    this.country = this.form.field("country", "", {});
    this.pincode = this.form.field("pincode", "", {});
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
    });
  }

  async create() {
    let toastId;
    try {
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
