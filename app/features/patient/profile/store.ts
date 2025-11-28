import { makeObservable, observable, action, runInAction, computed } from "mobx"
import { fetchWomanData } from "@/domain/patients/profile/services/patientservices"
import { fetchMedicalHistory } from "@/domain/patients/profile/services/patientservices"
import { fetchObstetricHistory } from "@/domain/patients/profile/services/patientservices"
import { fetchObstetricSummary } from "@/domain/patients/profile/services/patientservices"
import { fetchCurrentPregnancy } from "@/domain/patients/profile/services/patientservices"
import type { WomanRegistration } from "@/domain/patients/profile/models/patientmodel"
import type { MedicalHistory } from "@/domain/patients/profile/models/patientmodel"
import type { ObstetricHistory, ObstetricSummary, CurrentPregnancy } from "@/domain/patients/profile/models/zodmodels"
import { AppError } from "@/core/error/app-error"
import { logger } from "@/core/utils/logger"
import { DataState } from "@/ui/utils/data-state"

export class WomanProfileStore {
  // Woman profile
  woman: WomanRegistration | null = null
  profileState = DataState.init()

  // Medical history
  medicalHistory: MedicalHistory | null = null
  medicalHistoryState = DataState.init()

  // Obstetric history (list)
  obstetricHistory: ObstetricHistory[] = []
  obstetricHistoryState = DataState.init()

  // Obstetric summary
  obstetricSummary: ObstetricSummary | null = null
  obstetricSummaryState = DataState.init()

  // Current pregnancy
  currentPregnancy: CurrentPregnancy | null = null
  currentPregnancyState = DataState.init()

  constructor() {
    makeObservable(this, {
      // Observables
      woman: observable,
      profileState: observable,
      medicalHistory: observable,
      medicalHistoryState: observable,
      obstetricHistory: observable,
      obstetricHistoryState: observable,
      obstetricSummary: observable,
      obstetricSummaryState: observable,
      currentPregnancy: observable,
      currentPregnancyState: observable,

      // Actions
      fetchWomanProfile: action,
      fetchMedicalHistoryData: action,
      fetchObstetricHistoryData: action,
      fetchObstetricSummaryData: action,
      fetchCurrentPregnancyData: action,

      // Computed properties
      loading: computed,
      error: computed,
      medicalHistoryLoading: computed,
      medicalHistoryError: computed,
      obstetricHistoryLoading: computed,
      obstetricHistoryError: computed,
      obstetricSummaryLoading: computed,
      obstetricSummaryError: computed,
      currentPregnancyLoading: computed,
      currentPregnancyError: computed,
    })
  }

  // Fetch Woman Profile
  async fetchWomanProfile(patientId: string) {
    runInAction(() => {
      this.profileState = DataState.loading()
    })

    try {
      const data = await fetchWomanData(patientId)
      runInAction(() => {
        this.woman = data
        this.profileState = DataState.data(data)
      })
    } catch (error) {
      const appError = AppError.fromAny(error)
      logger.error("Failed to fetch woman profile", appError)
      runInAction(() => {
        this.profileState = DataState.error(appError)
      })
    }
  }

  // Fetch Medical History
  async fetchMedicalHistoryData(patientId: string) {
    runInAction(() => {
      this.medicalHistoryState = DataState.loading()
    })

    try {
      const res = await fetchMedicalHistory(patientId)
      const data = res.getOrThrow()
      
      runInAction(() => {
        this.medicalHistory = data
        this.medicalHistoryState = DataState.data(data)
      })
    } catch (error) {
      const appError = AppError.fromAny(error)
      logger.error("Failed to fetch medical history", appError)
      runInAction(() => {
        this.medicalHistory = null
        this.medicalHistoryState = DataState.error(appError)
      })
    }
  }

  // Fetch Obstetric History (list)
  async fetchObstetricHistoryData(patientId: string) {
    runInAction(() => {
      this.obstetricHistoryState = DataState.loading()
    })

    try {
      const res = await fetchObstetricHistory(patientId)
      const data = res.getOrThrow()
      
      runInAction(() => {
        this.obstetricHistory = data
        this.obstetricHistoryState = DataState.data(data)
      })
    } catch (error) {
      const appError = AppError.fromAny(error)
      logger.error("Failed to fetch obstetric history", appError)
      runInAction(() => {
        this.obstetricHistory = []
        this.obstetricHistoryState = DataState.error(appError)
      })
    }
  }

  // Fetch Obstetric Summary
  async fetchObstetricSummaryData(patientId: string) {
    runInAction(() => {
      this.obstetricSummaryState = DataState.loading()
    })

    try {
      const res = await fetchObstetricSummary(patientId)
      const data = res.getOrThrow()
      
      runInAction(() => {
        this.obstetricSummary = data
        this.obstetricSummaryState = DataState.data(data)
      })
    } catch (error) {
      const appError = AppError.fromAny(error)
      logger.error("Failed to fetch obstetric summary", appError)
      runInAction(() => {
        this.obstetricSummary = null
        this.obstetricSummaryState = DataState.error(appError)
      })
    }
  }

  // Fetch Current Pregnancy
  async fetchCurrentPregnancyData(patientId: string) {
    runInAction(() => {
      this.currentPregnancyState = DataState.loading()
    })

    try {
      const res = await fetchCurrentPregnancy(patientId)
      const data = res.getOrThrow()
      
      runInAction(() => {
        this.currentPregnancy = data
        this.currentPregnancyState = DataState.data(data)
      })
    } catch (error) {
      const appError = AppError.fromAny(error)
      logger.error("Failed to fetch current pregnancy", appError)
      runInAction(() => {
        this.currentPregnancy = null
        this.currentPregnancyState = DataState.error(appError)
      })
    }
  }

  // COMPUTED GETTERS

  get loading() {
    return this.profileState.isLoading
  }

  get error() {
    return this.profileState.error?.message || null
  }

  get medicalHistoryLoading() {
    return this.medicalHistoryState.isLoading
  }

  get medicalHistoryError() {
    return this.medicalHistoryState.error?.message || null
  }

  get obstetricHistoryLoading() {
    return this.obstetricHistoryState.isLoading
  }

  get obstetricHistoryError() {
    return this.obstetricHistoryState.error?.message || null
  }

  get obstetricSummaryLoading() {
    return this.obstetricSummaryState.isLoading
  }

  get obstetricSummaryError() {
    return this.obstetricSummaryState.error?.message || null
  }

  get currentPregnancyLoading() {
    return this.currentPregnancyState.isLoading
  }

  get currentPregnancyError() {
    return this.currentPregnancyState.error?.message || null
  }
}