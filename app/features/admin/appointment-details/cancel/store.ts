import { AppError } from "@/core/error/app-error";
import { AppointmentDetails } from "@/domain/appointment/models/appointment-details";
import { CancellationMetadata } from "@/domain/appointment/models/cancellation-metadata";
import { CancellationReq } from "@/domain/appointment/models/cancellation-req";
import { cancelAppointment, getAppointmentDetailById, getCancellationMetadata } from "@/domain/appointment/services/appointment-service";
import { Amount } from "@/domain/payments/models/amount";
import { validateCancelReason, validateRefundAmount } from "@/domain/validation/appointment-validations";
import { toast } from "@/ui/components/toast";
import { DataState } from "@/ui/utils/data-state";
import { InputValue } from "@/ui/utils/input-value";
import { validateInputValues } from "@/ui/utils/input-value-utils";
import { makeObservable, observable, runInAction } from "mobx";

export type CancelAppointmentStoreProps = {
    appointmentId: number;
    onAppointmentCancelled: () => void;
    onClose: () => void;
}

export class CancelAppointmentStore {
    appointmentId: number;
    onAppointmentCancelled: () => void;
    onClose: () => void;

    reason: InputValue<string> = new InputValue<string>("");
    refundAmount: InputValue<string> = new InputValue<string>("");

    _appointmentDetails: AppointmentDetails | null = null;
    _metadata: CancellationMetadata | null = null;
    initDataState: DataState<undefined> = DataState.init();
    cancelState: DataState<undefined> = DataState.init();

    constructor(props: CancelAppointmentStoreProps) {
        this.appointmentId = props.appointmentId;
        this.onAppointmentCancelled = props.onAppointmentCancelled;
        this.onClose = props.onClose;
        makeObservable(this, {
            initDataState: observable.ref,
            cancelState: observable.ref,
        });
        this.reason.validator = (value) => validateCancelReason(value);
        this.refundAmount.validator = (value) => validateRefundAmount(value, {
            minAmount: this.metadata.minRefundAmount.value,
            maxAmount: this.metadata.maxRefundAmount.value,
        });
    }

    async loadInitData() {
        try {
            runInAction(() => {
                this.initDataState = DataState.loading();
            });
            const detailsRes = (await getAppointmentDetailById(this.appointmentId)).getOrThrow();
            const metaDataRes = (await getCancellationMetadata(this.appointmentId)).getOrThrow();

            this._appointmentDetails = detailsRes;
            this._metadata = metaDataRes;
            if (this.appointmentDetails.status.isCancelled) {
                toast.info("Appointment is already cancelled.");
                this.onAppointmentCancelled();
            }
            runInAction(() => {
                this.initDataState = DataState.data(undefined);
            });
            this.populateInitData();
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.initDataState = DataState.error(appError);
            });
        }
    }

    populateInitData() {
        this.refundAmount.value = this.metadata.defaultRefundAmount.value.toString();
    }

    get appointmentDetails(): AppointmentDetails {
        return this._appointmentDetails!;
    }

    get metadata(): CancellationMetadata {
        return this._metadata!;
    }

    get isCancellationAllowed(): boolean {
        // Allow cancellation only for tentative or confirmed appointments
        return this.appointmentDetails.status.isTenative || this.appointmentDetails.status.isConfirmed;
    }

    validateFields(): boolean {
        const fields = [this.reason];
        if (this.appointmentDetails.status.isConfirmed) {
            fields.push(this.refundAmount);
        }
        const isValid = validateInputValues(fields);
        if (!isValid) {
            toast.error("Please correct the errors in the form before proceeding.");
            return false;
        }
        return true;
    }


    async cancelAppointment() {
        if (!this.validateFields()) {
            // If validation fails, do not proceed with cancellation
            return;
        }
        try {
            runInAction(() => {
                this.cancelState = DataState.loading();
            });
            const amountFloat = parseFloat(this.refundAmount.value);
            const amount = Amount.fromValue(amountFloat);
            const req = new CancellationReq({
                reason: this.reason.value,
                amount: amount,
                appointmentId: this.appointmentId,
            });
            const result = (await cancelAppointment(req)).getOrThrow();
            toast.success("Appointment cancelled successfully.");
            this.onAppointmentCancelled();
            runInAction(() => {
                this.cancelState = DataState.data(undefined);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            toast.error(appError.message, {
                description: appError.description,
            });
            runInAction(() => {
                this.cancelState = DataState.error(appError);
            });
        }
    }
}