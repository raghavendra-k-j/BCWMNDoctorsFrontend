import type { JsonObject } from "@/core/types/json";
import { Amount } from "@/domain/payments/models/amount";
import { OrderStatus } from "@/domain/payments/models/order-status";

export type AppointmentPaymentOrderProps = {
    id: number;
    amount: Amount;
    createdAt: Date;
    status: OrderStatus;
};

export class AppointmentPaymentOrder {
    public readonly id: number;
    public readonly amount: Amount;
    public readonly createdAt: Date;
    public readonly status: OrderStatus;

    constructor(props: AppointmentPaymentOrderProps) {
        this.id = props.id;
        this.amount = props.amount;
        this.createdAt = props.createdAt;
        this.status = props.status;
    }

    static fromJson(json: JsonObject): AppointmentPaymentOrder {
        return new AppointmentPaymentOrder({
            id: json.id,
            amount: Amount.fromJson(json.amount as JsonObject),
            createdAt: new Date(json.createdAt),
            status: OrderStatus.fromValue(json.status),
        });
    }

    toJson(): JsonObject {
        return {
            id: this.id,
            amount: this.amount.toJson(),
            createdAt: this.createdAt.toISOString(),
            status: this.status.value,
        };
    }
}