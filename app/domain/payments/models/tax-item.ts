import type { JsonObject } from "@/core/types/json";
import { Amount } from "@/domain/payments/models/amount";

export type TaxItemProps = {
    code: string;
    label: string;
    amount: Amount;
    percentage: number;
};

export class TaxItem {
    public readonly code: string;
    public readonly label: string;
    public readonly amount: Amount;
    public readonly percentage: number;

    constructor(props: TaxItemProps) {
        this.code = props.code;
        this.label = props.label;
        this.amount = props.amount;
        this.percentage = props.percentage;
    }

    static fromJson(json: JsonObject): TaxItem {
        return new TaxItem({
            code: json.code,
            label: json.label,
            amount: Amount.fromJson(json.amount as JsonObject),
            percentage: json.percentage,
        });
    }

    toJson(): JsonObject {
        return {
            code: this.code,
            label: this.label,
            amount: this.amount.toJson(),
            percentage: this.percentage,
        };
    }
}
