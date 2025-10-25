import { AppError } from "@/core/error/app-error";
import { AppointmentPayment } from "@/domain/appointment/models/appointment-payment";
import { createAppointment, getAppointmentPaymentPreview } from "@/domain/appointment/services/appointment-service";
import { adminAppointmentDetailsRoute } from "@/features/shared/routes/admin-routes";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { DataState } from "@/ui/utils/data-state";
import { makeObservable, observable, runInAction } from "mobx";
import type { CreateAppointmentStore } from "../create/store";
import { CurrentAppointmentStepView } from "../models/create-appointment-view";
import { toast } from "@/ui/components/toast";

export class ReviewStore {

    parentStore: CreateAppointmentStore;
    createState: DataState<void> = DataState.init();
    paymentInfoState: DataState<AppointmentPayment> = DataState.init();

    constructor({ parentStore }: { parentStore: CreateAppointmentStore }) {
        this.parentStore = parentStore;
        makeObservable(this, {
            createState: observable.ref,
            paymentInfoState: observable.ref,
        });
    }

    get paymentInfo(): AppointmentPayment {
        return this.paymentInfoState.value!;
    }

    async loadPaymentDetails() {
        try {
            runInAction(() => {
                this.paymentInfoState = DataState.loading();
            });
            const payment = (await getAppointmentPaymentPreview()).getOrThrow();
            runInAction(() => {
                this.paymentInfoState = DataState.data(payment);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.paymentInfoState = DataState.error(appError);
            });
        }
    }

    async createAppointment() {
        try {
            runInAction(() => {
                this.createState = DataState.loading();
            });
            const appointmentDetails = (await createAppointment()).getOrThrow();
            runInAction(() => {
                this.createState = DataState.data(undefined);
            });
            toast.success("Appointment created successfully.");
            this.parentStore.navigate(
                replaceRouteParams(adminAppointmentDetailsRoute, { appointmentId: appointmentDetails.id.toString() }),
                { replace: true }
            );
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            this.createState = DataState.error(appError);
        }
    }

    backToConsultationDetails(): void {
        this.parentStore.changeView(CurrentAppointmentStepView.CONSULATION_DETAILS);
    }

}