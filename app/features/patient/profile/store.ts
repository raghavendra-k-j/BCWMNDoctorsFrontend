import { makeObservable, observable, action, runInAction } from "mobx";
import { fetchWomanData } from "@/domain/patients/profile/services/patientservices";
import type { WomanRegistration } from "@/domain/patients/profile/models/patientmodel";
import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { DataState } from "@/ui/utils/data-state";

export class WomanProfileStore {
  woman: WomanRegistration | null = null;
  profileState = DataState.init();

  constructor() {
    makeObservable(this, {
      woman: observable,
      profileState: observable,
      fetchWomanProfile: action,
    });
  }

  async fetchWomanProfile(patientId: string) {
    runInAction(() => {
      this.profileState = DataState.loading();
    });

    try {
      const data = await fetchWomanData(patientId);
      runInAction(() => {
        this.woman = data;
        this.profileState = DataState.data(data);
      });
    } catch (error) {
      const appError = AppError.fromAny(error);
      logger.error("Failed to fetch woman profile", appError);
      runInAction(() => {
        this.profileState = DataState.error(appError);
      });
    }
  }

  get loading() {
    return this.profileState.isLoading;
  }

  get error() {
    return this.profileState.error?.message || null;
  }
}