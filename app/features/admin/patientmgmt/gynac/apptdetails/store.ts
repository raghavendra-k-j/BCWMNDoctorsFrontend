import { makeObservable, observable, action, runInAction } from "mobx";
import { DataState } from "@/ui/utils/data-state";
import { AppError } from "@/core/error/app-error";
import type { AppointmentDetails } from "@/domain/common/models/apptdetailmodel";
import { AppointmentDetailsService } from "@/domain/common/apptdetailsview/apptdetailservices";

export class AppointmentDetailsStore {
    appointmentState: DataState<AppointmentDetails | null> = DataState.init();

    constructor() {
        makeObservable(this, {
            appointmentState: observable.ref,
            loadAppointmentDetails: action,
        });
    }

    async loadAppointmentDetails(patientId: string | number) {
        if (this.appointmentState.isLoaded || this.appointmentState.isLoading) return;

        try {
            runInAction(() => {
                this.appointmentState = DataState.loading();
            });

            const res = await AppointmentDetailsService.fetchAppointmentDetails(patientId);

            runInAction(() => {
                if (res.isError()) {
                    this.appointmentState = DataState.error(res.getError());
                } else {
                    this.appointmentState = DataState.data(res.getData());
                }
            });
        } catch (error) {
            runInAction(() => {
                this.appointmentState = DataState.error(AppError.fromAny(error));
            });
        }
    }

    reset() {
        runInAction(() => {
            this.appointmentState = DataState.init();
        });
    }
}
