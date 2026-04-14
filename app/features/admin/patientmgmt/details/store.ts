import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import { getDrugAllergies } from "@/domain/medical-history/services/drug-allergies-service";
import type { ObstetricSummary } from "@/domain/patientmgmt/models/obs-summary";
import type { PatientDetails } from "@/domain/patientmgmt/models/patient-details";
import { getPatientDetailsById } from "@/domain/patientmgmt/services/patients-service";
import type { SessionStore } from "@/features/session/store";
import { canEditPatient, canViewPatient } from "@/features/shared/permissions";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from 'i18next';
import { makeObservable, observable, runInAction } from "mobx";
import type { ObstetricSummaryResponse } from "../../../common/obs-history/api/model/obs-summary-response";
import { getObstetricSummary } from "../../../common/obs-history/api/services/services";
import { ProfileViewMode } from "../../../common/profile-view/types";
import { getPregnancyByPatientId, type PregnancyDetailsDto } from "../currentpregnancy/service";

export class PatientDetailsStore {

    patientId: string;
    sessionStore: SessionStore;
    t: TFunction;

    initDataState: DataState<void> = DataState.init();
    _patientDetails: PatientDetails | null = null;
    _currentPregnancy: PregnancyDetailsDto | null = null;
    _obsSummary: ObstetricSummaryResponse | null = null;
    _drugAllergies: string[] | null = null;

    profileViewMode: ProfileViewMode = ProfileViewMode.VIEW;

    constructor({ patientId, sessionStore, t }: { patientId: string; sessionStore: SessionStore; t: TFunction }) {
        this.patientId = patientId;
        this.sessionStore = sessionStore;
        this.t = t;
        makeObservable(this, {
            initDataState: observable.ref,
            _patientDetails: observable.ref,
            _currentPregnancy: observable.ref,
            _obsSummary: observable.ref,
            _drugAllergies: observable.ref,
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
        runInAction(() => {
            this.initDataState = DataState.init();
            this._patientDetails = null;
            this._currentPregnancy = null;
            this._obsSummary = null;
            this._drugAllergies = null;
        });
    }
    //#endregion

    //#region Common Getters
    get actor() {
        return this.sessionStore.currentUser;
    }

    get canView() {
        return canViewPatient(this.sessionStore.adminUser.sessionRole);
    }

    get canEdit() {
        return canEditPatient(this.sessionStore.adminUser.sessionRole);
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
        if (!this._obsSummary) return null;
        return {
            gravida: this._obsSummary.gravida ?? 0,
            para: this._obsSummary.para ?? 0,
            living: this._obsSummary.totalLivingChildren ?? 0,
            abortion: this._obsSummary.totalAbortions ?? 0,
            ectopic: this._obsSummary.ectopic ?? 0,
            miscarriage: this._obsSummary.totalMiscarriages ?? 0,
        };
    }

    getDrugAllergiesSummary(): string[] | null {
        return this._drugAllergies;
    }

    getRisksSummary(): string[] | null {
        if (!this._patientDetails) return null;
        return ["Gestational Diabetes", "Hypertension", "Previous C-Section"];
    }
    //#endregion

    //region Loading Patient Details-
    //TODO: Refractor the Get Current Preganancy Part
    async loadPatientDetails() {
        try {
            runInAction(() => {
                this.initDataState = DataState.loading();
            });
            const [patientResult, pregnancyResult, obsSummaryResult] = await Promise.all([
                getPatientDetailsById(this.patientId),
                getPregnancyByPatientId(this.patientId),
                getObstetricSummary(this.patientId),
            ]);

            const patientDetails = patientResult.getOrThrow();
            const currentPregnancy = pregnancyResult.isData() ? pregnancyResult.data : null;
            const obsSummary = obsSummaryResult.isData() ? obsSummaryResult.data : null;

            const drugAllergies = await this.fetchDrugAllergiesSummary();

            runInAction(() => {
                this._patientDetails = patientDetails;
                this._currentPregnancy = currentPregnancy;
                this._obsSummary = obsSummary;
                this._drugAllergies = drugAllergies;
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

    async refreshDrugAllergiesSummary() {
        try {
            const drugAllergies = await this.fetchDrugAllergiesSummary();
            runInAction(() => {
                this._drugAllergies = drugAllergies;
            });
        } catch (error) {
            logger.warn("Unable to refresh drug allergies summary", error);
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

    private async fetchDrugAllergiesSummary(): Promise<string[] | null> {
        const drugAllergiesResult = await getDrugAllergies(this.patientId);
        if (drugAllergiesResult.isData()) {
            return drugAllergiesResult.getData();
        }

        logger.warn("Unable to load drug allergies", drugAllergiesResult.getError());
        return null;
    }

}
