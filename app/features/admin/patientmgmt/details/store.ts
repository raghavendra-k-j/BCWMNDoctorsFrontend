import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { ObstetricSummary } from "@/domain/patientmgmt/models/obs-summary";
import type { PatientDetails } from "@/domain/patientmgmt/models/patient-details";
import { getPatientDetailsById } from "@/domain/patientmgmt/services/patients-service";
import type { SessionStore } from "@/features/session/store";
import { canEditPatient, canViewPatient } from "@/features/shared/permissions";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from 'i18next';
import { makeObservable, observable, runInAction } from "mobx";
import { getPregnancyByPatientId, type PregnancyDetailsDto } from "../currentpregnancy/service";
import { ProfileViewMode } from "./types";

export class PatientDetailsStore {

    patientId: string;
    sessionStore: SessionStore;
    t: TFunction;

    initDataState: DataState<void> = DataState.init();
    _patientDetails: PatientDetails | null = null;
    _currentPregnancy: PregnancyDetailsDto | null = null;

    profileViewMode: ProfileViewMode = ProfileViewMode.VIEW;

    constructor({ patientId, sessionStore, t }: { patientId: string; sessionStore: SessionStore; t: TFunction }) {
        this.patientId = patientId;
        this.sessionStore = sessionStore;
        this.t = t;
        makeObservable(this, {
            initDataState: observable.ref,
            _patientDetails: observable.ref,
            _currentPregnancy: observable.ref,
            profileViewMode: observable.ref,
        });
    }

    //#region Mounting and Unmounting
    mount() {
        if (this.initDataState.isInit) {
            this.loadPatientDetails();
        }
    }

    unmount() {
        this.initDataState = DataState.init();
        this._patientDetails = null;
        this._currentPregnancy = null;
    }
    //#endregion

    //#region Common Getters
    get actor() {
        return this.sessionStore.currentUser;
    }

    get canView() {
        if (this.sessionStore.isAdminLoggedIn) {
            return canViewPatient(this.sessionStore.adminUser.sessionRole);
        }
        if (this.sessionStore.isPatientLoggedIn) {
            // A patient can view their own profile
            return this.sessionStore.patientUser.userId === this.patientId;
        }
        return false;
    }

    get canEdit() {
        if (this.sessionStore.isAdminLoggedIn) {
            return canEditPatient(this.sessionStore.adminUser.sessionRole);
        }
        if (this.sessionStore.isPatientLoggedIn) {
            // A patient can edit their own profile
            return this.sessionStore.patientUser.userId === this.patientId;
        }
        return false;
    }

    get patientDetails(): PatientDetails {
        return this._patientDetails!;
    }

    get currentPregnancy(): PregnancyDetailsDto | null {
        return this._currentPregnancy;
    }

    get hasActivePregnancy(): boolean {
        return this._currentPregnancy != null;
    }
    //#endregion


    //#region Summary Getters
    getObstetricSummary(): ObstetricSummary | null {
        if (!this._patientDetails) return null;
        return { gravida: 3, para: 2, living: 2, abortion: 1 };
    }

    getDrugAllergiesSummary(): string[] | null {
        if (!this._patientDetails) return null;
        return ["Penicillin", "Aspirin", "Sulfa drugs"];
    }

    getRisksSummary(): string[] | null {
        if (!this._patientDetails) return null;
        return ["Gestational Diabetes", "Hypertension", "Previous C-Section"];
    }
    //#endregion

    //region Loading Patient Details
    //TODO: Refractor the Get Current Preganancy Part
    async loadPatientDetails() {
        try {
            runInAction(() => {
                this.initDataState = DataState.loading();
            });
            const [patientResult, pregnancyResult] = await Promise.all([
                getPatientDetailsById(this.patientId),
                getPregnancyByPatientId(this.patientId),
            ]);

            const patientDetails = patientResult.getOrThrow();
            const currentPregnancy = pregnancyResult.isData() ? pregnancyResult.data : null;

            runInAction(() => {
                this._patientDetails = patientDetails;
                this._currentPregnancy = currentPregnancy;
                this.initDataState = DataState.data(undefined);
            });

            if (pregnancyResult.isError()) {
                logger.warn("Unable to load pregnancy details", pregnancyResult.error);
            }
        }
        catch (error) {
            logger.error("Unable to load patient details", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.initDataState = DataState.error(appError);
            });
        }
    }

    updatePatientDetails(patientDetails: PatientDetails) {
        runInAction(() => {
            this._patientDetails = patientDetails;
        });
    }

    updateCurrentPregnancy(pregnancy: PregnancyDetailsDto | null) {
        runInAction(() => {
            this._currentPregnancy = pregnancy;
        });
    }
    //#endregion

    //#region Toggle Profile Modes
    enterEditMode() {
        runInAction(() => {
            this.profileViewMode = ProfileViewMode.EDIT;
        });
    }

    enterViewMode() {
        runInAction(() => {
            this.profileViewMode = ProfileViewMode.VIEW;
        });
    }

    toggleProfileMode() {
        runInAction(() => {
            if (this.profileViewMode === ProfileViewMode.VIEW) {
                this.profileViewMode = ProfileViewMode.EDIT;
            } else {
                this.profileViewMode = ProfileViewMode.VIEW;
            }
        });
    }
    //#endregion

}
