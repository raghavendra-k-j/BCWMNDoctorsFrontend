import { makeObservable, observable, action, runInAction } from "mobx";
import { fetchWomanData } from "@/domain/patients/profile/services/patientservices";
import type { WomanRegistration } from "@/domain/patients/profile/models/patientmodel";
import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import { DataState } from "@/ui/utils/data-state";

export class WomanProfileStore {
  woman: WomanRegistration | null = null;
  profileState = DataState.init<WomanRegistration>();

  // ✅ NEW: Track which tab is active
  activeTab: "overview" | "medical" | "visit" = "overview";

  constructor() {
    makeObservable(this, {
      woman: observable,
      profileState: observable,
      activeTab: observable,
      fetchWomanProfile: action,
      setTab: action,
    });
  }

  setTab(tab: "overview" | "medical" | "visit") {
    this.activeTab = tab;
  }

  async fetchWomanProfile(email: string) {
    runInAction(() => {
      this.profileState = DataState.loading();
    });

    try {
      const data = await fetchWomanData(email);

      runInAction(() => {
        this.woman = data;
        this.profileState = DataState.data(data);
      });

      logger.info("Woman profile loaded successfully", { email });
    } catch (error) {
      const appError = AppError.fromAny(error);
      logger.error("Failed to load woman profile", error);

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
