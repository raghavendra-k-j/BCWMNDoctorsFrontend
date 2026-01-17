import { toAppError } from "@/core/error/app-error-factory";
import { logger } from "@/core/utils/logger";
import type { PatientDetails } from "@/domain/patientmgmt/models/patient-details";
import { getPatientDetailsById } from "@/domain/patientmgmt/services/patients-service";
import type { SessionStore } from "@/features/session/store";
import { DataState } from "@/ui/utils/data-state";
import type { TFunction } from 'i18next';
import { computed, makeObservable, observable, runInAction } from "mobx";
import { ProfileViewMode } from "./types";

export class PatientDetailsStore {


    patientId: string;
    sessionStore: SessionStore;
    t: TFunction;
    patientDetailsState: DataState<PatientDetails> = DataState.init();
    profileViewMode: ProfileViewMode = ProfileViewMode.VIEW;

    constructor({ patientId, sessionStore, t }: { patientId: string; sessionStore: SessionStore; t: TFunction }) {
        this.patientId = patientId;
        this.sessionStore = sessionStore;
        this.t = t;
        makeObservable(this, {
            patientDetailsState: observable.ref,
            profileViewMode: observable,
            patientDetails: computed,
        });
    }


    //#region Mounting and Unmounting
    mount() {
        if(this.patientDetailsState.isInit) {
            this.loadPatientDetails();
        }
    }

    unmount() {
        this.patientDetailsState = DataState.init();
    }
    //#endregion

    
    //#region Common Getters
    get actor() {
        return this.sessionStore.adminUser;
    }

    get patientDetails(): PatientDetails {
        return this.patientDetailsState.value!;
    }
    //#endregion

    //region Loading Patient Details
    async loadPatientDetails() {
        try {
            runInAction(() => {
                this.patientDetailsState = DataState.loading();
            });
            const result = (await getPatientDetailsById(this.patientId)).getOrThrow();
            this.updatePatientDetails(result);
        }
        catch (error) {
            logger.error("Unable to load patient details", error);
            const appError = toAppError(error);
            runInAction(() => {
                this.patientDetailsState = DataState.error(appError);
            });
        }
    }

    updatePatientDetails(patientDetails: PatientDetails) {
        runInAction(() => {
            this.patientDetailsState = DataState.data(patientDetails);
        });
    }
    //endregion

    //region Toggle Profile Modes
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
    //endregion

}
