import { AppError } from "@/core/error/app-error";
import type { AppointmentDetails } from "@/domain/appointment/models/appointment-details";
import { getAppointmentDetailById } from "@/domain/appointment/services/appointment-service";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";

type AppointmentDetailsStoreProps = {
    id: number;
};

export class AppointmentDetailsStore {

    id: number;
    detailsState: DataState<AppointmentDetails> = DataState.init();

    constructor(props: AppointmentDetailsStoreProps) {
        this.id = props.id;
        makeObservable(this, {
            detailsState: observable.ref,
        });
    }

    get details() {
        return this.detailsState.value!;
    }

    updateAppointmentDetails(details: AppointmentDetails) {
        runInAction(() => {
            this.detailsState = DataState.data(details);
        });
    }

    async loadAppointmentDetails() {
        try {
            runInAction(() => {
                this.detailsState = DataState.loading();
            });
            const details = (await getAppointmentDetailById(this.id!)).getOrThrow();
            runInAction(() => {
                this.detailsState = DataState.data(details);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.detailsState = DataState.error(appError);
            });
        }
    }

}