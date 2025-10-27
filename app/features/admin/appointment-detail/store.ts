import { makeObservable, observable, runInAction, action } from "mobx";
import { AppError } from "@/core/error/app-error";
import { DataState } from "@/ui/utils/data-state";
import { AppointmentDetails } from "@/domain/appointment/models/appointment-details";
import { getAppointmentDetailById } from "@/domain/appointment/services/appointment-service";

type AdminAppointmentDetailStoreProps = {
    appointmentId: number;
};

export class AdminAppointmentDetailStore {
    appointmentId: number;
    appointmentDetailState: DataState<AppointmentDetails> = DataState.init();

    constructor({ appointmentId }: AdminAppointmentDetailStoreProps) {
        this.appointmentId = appointmentId;
        makeObservable(this, {
            appointmentDetailState: observable.ref,
            loadAppointmentDetail: action,
        });
    }

    async loadAppointmentDetail() {
        try {
            runInAction(() => {
                this.appointmentDetailState = DataState.loading();
            });
            const res = (await getAppointmentDetailById({ appointmentId: this.appointmentId })).getOrThrow();
            runInAction(() => {
                this.appointmentDetailState = DataState.data(res);
            });
        } catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.appointmentDetailState = DataState.error(appError);
            });
        }
    }
}