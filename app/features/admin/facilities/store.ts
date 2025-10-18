import { AppError } from "@/core/error/app-error";
import type { FacilityDetail } from "@/domain/facilitymgmt/models/facility-details";
import { getFacilityDetailById } from "@/domain/facilitymgmt/services/facility_services";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";

type FacilitiesStoreParams = {
  facilityId: number;
};

export class FacilitiesStore {
  facilityId: number;
  name: string;

  facilityDetailsState: DataState<FacilityDetail> = DataState.init();

  // ✅ Constructor with named parameters
  constructor({ facilityId }: FacilitiesStoreParams) {
    this.facilityId = facilityId;

    makeObservable(this, {
      facilityDetailsState: observable.ref,
    });
  }

  async loadFacilityDetail() {
    try {
      runInAction(() => {
        this.facilityDetailsState = DataState.loading();
      });
      const res = (
        await getFacilityDetailById({ facilityId: this.facilityId })
      ).getOrThrow();
      runInAction(() => {
        this.facilityDetailsState = DataState.data(res);
        this.populateFormData();
      });
    } catch (error) {
      const appError = AppError.fromAny(error);
      runInAction(() => {
        this.facilityDetailsState = DataState.error(appError);
      });
    }
  }

  get data(): FacilityDetail {
    return this.facilityDetailsState.value!;
  }


  populateFormData() {
    this.name = this.data.name;
  }
}
