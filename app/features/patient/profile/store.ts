import { makeObservable, observable, action, runInAction } from "mobx";
import { fetchWomanData } from "@/domain/patients/profile/services/patientservices";
import { fetchMedicalHistory } from "@/domain/patients/profile/services/patientservices";
import { fetchObstetricHistory } from "@/domain/patients/profile/services/patientservices";
import { fetchObstetricSummary } from "@/domain/patients/profile/services/patientservices";
import type { WomanRegistration } from "@/domain/patients/profile/models/patientmodel";
import type { MedicalHistory } from "@/domain/patients/profile/models/patientmodel";
import type { ObstetricHistory } from "@/domain/patients/profile/models/patientmodel";
import type {ObstetricSummary} from "@/domain/patients/profile/models/zodmodels";
import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { DataState } from "@/ui/utils/data-state";

export class WomanProfileStore {
  // Woman profile
  woman: WomanRegistration | null = null;
  profileState = DataState.init();

  // Medical history
  medicalHistory: MedicalHistory | null = null;
  medicalHistoryState = DataState.init();

  // Obstetric history (list)
  obstetricHistory: ObstetricHistory[] = [];
  obstetricHistoryState = DataState.init();

  obstetricSummary: ObstetricSummary | null = null;
  obstetricSummaryState = DataState.init();


  constructor() {
    makeObservable(this, {
      woman: observable,
      profileState: observable,

      medicalHistory: observable,
      medicalHistoryState: observable,

      obstetricHistory: observable,
      obstetricHistoryState: observable,

      obstetricSummary: observable,
      obstetricSummaryState: observable,

      fetchWomanProfile: action,
      fetchMedicalHistoryData: action,
      fetchObstetricHistoryData: action,
    });
  }

  // Fetch Woman Profile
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

  // Fetch Medical History
// Fetch Medical History
async fetchMedicalHistoryData(patientId: string) {
  runInAction(() => {
    this.medicalHistoryState = DataState.loading();
  });

  try {
    const res = await fetchMedicalHistory(patientId);
    const data = res.getOrThrow();   // <-- same handling as obstetric history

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


  // Fetch Obstetric History (list)
async fetchObstetricHistoryData(patientId: string) {
  runInAction(() => {
    this.obstetricHistoryState = DataState.loading();
  });

  try {
    const res = await fetchObstetricHistory(patientId);
    const data = res.getOrThrow();

    runInAction(() => {
      this.obstetricHistory = data;
      this.obstetricHistoryState = DataState.data(data);
    });
  } catch (error) {
    const appError = AppError.fromAny(error);
    logger.error("Failed to fetch obstetric history", appError);

    runInAction(() => {
      this.obstetricHistoryState = DataState.error(appError);
    });
  }
}

  // Fetch Obstetric Summary
  async fetchObstetricSummaryData(patientId: string) {
    runInAction(() => {
      this.obstetricSummaryState = DataState.loading();
    });

    try {
      const res = await fetchObstetricSummary(patientId);
      const data = res.getOrThrow();

      runInAction(() => {
        this.obstetricSummary = data;
        this.obstetricSummaryState = DataState.data(data);
      });
    } catch (error) {
      const appError = AppError.fromAny(error);
      logger.error("Failed to fetch obstetric summary", appError);

      runInAction(() => {
        this.obstetricSummaryState = DataState.error(appError);
      });
    }
  }

  // GETTERS -----------------------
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

  get obstetricHistoryLoading() {
    return this.obstetricHistoryState.isLoading;
  }

  get obstetricHistoryError() {
    return this.obstetricHistoryState.error?.message || null;
  }
  get obstetricSummaryLoading() {
    return this.obstetricSummaryState.isLoading;
  }

  get obstetricSummaryError() {
    return this.obstetricSummaryState.error?.message || null;
  }
}
