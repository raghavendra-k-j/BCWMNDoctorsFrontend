import type { JsonObject } from "@/core/types/json";
import { Amount } from "@/domain/payments/models/amount";
import { PaymentAttemptStatus } from "../../payments/models/payment-attempt-status";
import { PaymentMethodBase } from "@/domain/payments/models/payment-method-base";

export type AppointmentPaymentAttemptProps = {
    id: string;
    amount: Amount;
    attemptedAt: Date;
    status: PaymentAttemptStatus;
    paymentMethod: PaymentMethodBase;
    transactionId: string | null;
    completedAt: Date | null;
    failureReason?: string;
};

export class AppointmentPaymentAttempt {
    public readonly id: string;
    public readonly amount: Amount;
    public readonly attemptedAt: Date;
    public readonly status: PaymentAttemptStatus;
    public readonly paymentMethod: PaymentMethodBase;
    public readonly transactionId: string | null;
    public readonly completedAt: Date | null;
    public readonly failureReason?: string;

    constructor(props: AppointmentPaymentAttemptProps) {
        this.id = props.id;
        this.amount = props.amount;
        this.attemptedAt = props.attemptedAt;
        this.status = props.status;
        this.paymentMethod = props.paymentMethod;
        this.transactionId = props.transactionId;
        this.completedAt = props.completedAt;
        this.failureReason = props.failureReason;
    }

    static fromJson(json: JsonObject): AppointmentPaymentAttempt {
        return new AppointmentPaymentAttempt({
            id: json.id,
            amount: Amount.fromValue(json.amount),
            attemptedAt: new Date(json.attemptedAt),
            status: PaymentAttemptStatus.fromValue(json.status),
            paymentMethod: new PaymentMethodBase({ name: json.paymentMethod }),
            transactionId: json.transactionId,
            completedAt: json.completedAt ? new Date(json.completedAt) : null,
            failureReason: json.failureReason,
        });
    }

    toJson(): JsonObject {
        return {
            id: this.id,
            amount: this.amount.value,
            attemptedAt: this.attemptedAt.toISOString(),
            status: this.status.value,
            paymentMethod: this.paymentMethod.name,
            transactionId: this.transactionId,
            completedAt: this.completedAt?.toISOString() || null,
            failureReason: this.failureReason,
        };
    }
}
