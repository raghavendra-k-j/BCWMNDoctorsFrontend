import type { JsonObject } from "@/core/types/json";
import { Amount } from "@/domain/payments/models/amount";
import { PaymentAttemptStatus } from "../../payments/models/payment-attempt-status";
import { PaymentMethodBase } from "@/domain/payments/models/payment-method-base";

export type AppointmentPaymentAttemptProps = {
    id: number;
    amount: Amount;
    createdAt: Date;
    status: PaymentAttemptStatus;
    paymentMethod: PaymentMethodBase;
};

export class AppointmentPaymentAttempt {
    public readonly id: number;
    public readonly amount: Amount;
    public readonly createdAt: Date;
    public readonly status: PaymentAttemptStatus;
    public readonly paymentMethod: PaymentMethodBase;

    constructor(props: AppointmentPaymentAttemptProps) {
        this.id = props.id;
        this.amount = props.amount;
        this.createdAt = props.createdAt;
        this.status = props.status;
        this.paymentMethod = props.paymentMethod;
    }

    static fromJson(json: JsonObject): AppointmentPaymentAttempt {
        return new AppointmentPaymentAttempt({
            id: json.id,
            amount: Amount.fromJson(json.amount),
            createdAt: new Date(json.createdAt),
            status: PaymentAttemptStatus.fromValue(json.status),
            paymentMethod: PaymentMethodBase.fromJson(json.paymentMethod),
        });
    }

    toJson(): JsonObject {
        return {
            id: this.id,
            amount: this.amount.toJson(),
            createdAt: this.createdAt.toISOString(),
            status: this.status.value,
            paymentMethod: this.paymentMethod.toJson(),
        };
    }
}
