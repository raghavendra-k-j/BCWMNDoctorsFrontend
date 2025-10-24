import type { JsonObject } from "@/core/types/json";
import { Amount } from "@/domain/payments/models/amount";
import { TaxDetails } from "@/domain/payments/models/tax-details";

export type AppointmentPaymentProps = {
    subtotal: Amount;
    taxDetails: TaxDetails;
    totalAmount: Amount;
};

export class AppointmentPayment {
    public readonly subtotal: Amount;
    public readonly taxDetails: TaxDetails;
    public readonly totalAmount: Amount;

    constructor(props: AppointmentPaymentProps) {
        this.subtotal = props.subtotal;
        this.taxDetails = props.taxDetails;
        this.totalAmount = props.totalAmount;
    }

    static fromJson(json: JsonObject): AppointmentPayment {
        return new AppointmentPayment({
            subtotal: Amount.fromJson(json.subtotal as JsonObject),
            taxDetails: TaxDetails.fromJson(json.taxDetails as JsonObject),
            totalAmount: Amount.fromJson(json.totalAmount as JsonObject),
        });
    }

    toJson(): JsonObject {
        return {
            subtotal: this.subtotal.toJson(),
            taxDetails: this.taxDetails.toJson(),
            totalAmount: this.totalAmount.toJson(),
        };
    }
}
