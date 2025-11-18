import { makeObservable, observable, action, runInAction } from "mobx";
import { fetchWomanData, fetchMedicalHistory } from "@/domain/patients/profile/services/patientservices";
import type { WomanRegistration, MedicalHistory } from "@/domain/patients/profile/models/patientmodel";
import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { DataState } from "@/ui/utils/data-state";

export class WomanProfileStore {
  woman: WomanRegistration | null = null;
  profileState = DataState.init<WomanRegistration>();
  
  // ✅ NEW: Separate state for medical history
  medicalHistory: MedicalHistory | null = null;
  medicalHistoryState = DataState.init<MedicalHistory>();

  activeTab: "profile" | "medical-history" = "profile";

  constructor() {
    makeObservable(this, {
      woman: observable,
      profileState: observable,
      medicalHistory: observable,
      medicalHistoryState: observable,
      activeTab: observable,
      fetchWomanProfile: action,
      fetchMedicalHistoryData: action,
      setTab: action,
    });
  }

  setTab(tab: "profile" | "medical-history") {
    this.activeTab = tab;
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

  // ✅ NEW: Fetch medical history separately
  async fetchMedicalHistoryData(medWomanid: string) {
    runInAction(() => {
      this.medicalHistoryState = DataState.loading();
    });

    try {
      const data = await fetchMedicalHistory(medWomanid);

      runInAction(() => {
        this.medicalHistory = data;
        this.medicalHistoryState = data 
          ? DataState.data(data) 
          : DataState.error(new AppError({ message: "No medical history found", description: null }));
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