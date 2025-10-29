import { makeObservable, observable, action, runInAction } from "mobx";
import type { PatientData } from "@/domain/patients/profile/models/patientmodel";
import { fetchPatientData } from "@/domain/patients/profile/services/patientservices";
import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { DataState } from "@/ui/utils/data-state";

export class PatientProfileStore {
  patient: PatientData | null = null;
  profileState = DataState.init<PatientData>(); // unified data state (init/loading/data/error)

  constructor() {
    makeObservable(this, {
      patient: observable,
      profileState: observable,
      fetchPatientProfile: action,
    });
  }

  async fetchPatientProfile(email: string) {
    runInAction(() => {
      this.profileState = DataState.loading();
    });

    try {
      const data = await fetchPatientData(email);

      runInAction(() => {
        this.patient = data;
        this.profileState = DataState.data(data);
      });

      logger.info("✅ Patient profile loaded successfully", { email });
    } catch (error) {
      const appError = AppError.fromAny(error);
      logger.error("❌ Failed to load patient profile", error);

      runInAction(() => {
        this.profileState = DataState.error(appError);
      });
    }
  }

  // Optional helper getter for convenience
  get loading() {
    return this.profileState.isLoading;
  }

  get error() {
    return this.profileState.error?.message || null;
  }
}
