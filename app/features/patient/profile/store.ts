// store.ts - Update your WomanProfileStore
import { makeObservable, observable, action, runInAction } from "mobx";
import { fetchWomanData } from "@/domain/patients/profile/services/patientservices";
import { fetchMedicalHistory } from "@/domain/patients/profile/services/patientservices";
import type { WomanRegistration } from "@/domain/patients/profile/models/patientmodel";
import type { MedicalHistory } from "@/domain/patients/profile/models/patientmodel";
import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { DataState } from "@/ui/utils/data-state";

export class WomanProfileStore {
  woman: WomanRegistration | null = null;
  profileState = DataState.init();
  
  medicalHistory: MedicalHistory | null = null;
  medicalHistoryState = DataState.init();

  constructor() {
    makeObservable(this, {
      woman: observable,
      profileState: observable,
      medicalHistory: observable,
      medicalHistoryState: observable,
      fetchWomanProfile: action,
      fetchMedicalHistoryData: action,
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

  async fetchMedicalHistoryData(patientId: string) {
    runInAction(() => {
      this.medicalHistoryState = DataState.loading();
    });

    try {
      const data = await fetchMedicalHistory(patientId);
      runInAction(() => {
        this.medicalHistory = data;
        this.medicalHistoryState = DataState.data(data);
      });
    } catch (error) {
      const appError = AppError.fromAny(error);
      logger.error("Failed to fetch medical history", appError);
      runInAction(() => {
        this.medicalHistoryState = DataState.error(appError);
      });
    }
  }

  get loading() {
    return this.profileState.isLoading;
  }

  get error() {
    return this.profileState.error?.message || null;
  }

  get medicalHistoryLoading() {
    return this.medicalHistoryState.isLoading;
  }

  get medicalHistoryError() {
    return this.medicalHistoryState.error?.message || null;
  }
}