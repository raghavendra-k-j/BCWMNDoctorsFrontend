import { toAppError } from "@/core/error/app-error-factory";
import { getPatientProfileById } from "@/domain/patients/services/patient-profile-service";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";

export class MyProfileStore {

    patientProfileLoadState: DataState<any> = DataState.init();


    constructor() {
        makeObservable(this, {
            patientProfileLoadState: observable.ref,
        });
    }

    async loadPatientProfile(id: number) {
        try {
            runInAction(() => {
                this.patientProfileLoadState = DataState.loading();
            });
            const response = (await getPatientProfileById(id.toString())).getOrThrow();
            runInAction(() => {
                this.patientProfileLoadState = DataState.data(response);
            });
        }
        catch (error) {
            console.error("Error loading patient profile:", error);
            const appError = toAppError(error);
            this.patientProfileLoadState = DataState.error(appError);
        }
    }

}