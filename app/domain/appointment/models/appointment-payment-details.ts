import type { JsonObject } from "@/core/types/json";
import { AppointmentPayment } from "./appointment-payment";
import { AppointmentPaymentAttempt } from "./appointment-payment-attempt";
import { PaymentStatus } from "@/domain/payments/models/payment-status";

export type AppointmentPaymentDetailsProps = {
    appointmentPayment: AppointmentPayment;
    paymentAttempts: AppointmentPaymentAttempt[];
    paymentStatus: PaymentStatus;
    successfulPaymentItem: AppointmentPaymentAttempt | null;
};

export class AppointmentPaymentDetails {
    public readonly appointmentPayment: AppointmentPayment;
    public readonly paymentAttempts: AppointmentPaymentAttempt[];
    public readonly paymentStatus: PaymentStatus;
    public readonly successfulPaymentItem: AppointmentPaymentAttempt | null;

    constructor(props: AppointmentPaymentDetailsProps) {
        this.appointmentPayment = props.appointmentPayment;
        this.paymentAttempts = props.paymentAttempts;
        this.paymentStatus = props.paymentStatus;
        this.successfulPaymentItem = props.successfulPaymentItem;
    }

    static fromJson(json: JsonObject): AppointmentPaymentDetails {
        return new AppointmentPaymentDetails({
            appointmentPayment: AppointmentPayment.fromJson(json.appointmentPayment as JsonObject),
            paymentAttempts: (json.paymentAttempts as JsonObject[]).map(AppointmentPaymentAttempt.fromJson),
            paymentStatus: PaymentStatus.fromValue(json.paymentStatus),
            successfulPaymentItem: json.successfulPaymentItem ? AppointmentPaymentAttempt.fromJson(json.successfulPaymentItem as JsonObject) : null,
        });
    }

    toJson(): JsonObject {
        return {
            appointmentPayment: this.appointmentPayment.toJson(),
            paymentAttempts: this.paymentAttempts.map(attempt => attempt.toJson()),
            paymentStatus: this.paymentStatus.value,
            successfulPaymentItem: this.successfulPaymentItem?.toJson() || null,
        };
    }
}