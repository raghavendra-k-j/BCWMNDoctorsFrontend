import type { JsonObject } from "@/core/types/json";
import { TaxItem } from "./tax-item";
import { Amount } from "./amount";

export type TaxDetailsProps = {
    label: string;
    percentage: number;
    taxItems: TaxItem[];
};

export class TaxDetails {
    public readonly label: string;
    public readonly percentage: number;
    public readonly taxItems: TaxItem[];

    constructor(props: TaxDetailsProps) {
        this.label = props.label;
        this.percentage = props.percentage;
        this.taxItems = props.taxItems;
    }

    static fromJson(json: JsonObject): TaxDetails {
        return new TaxDetails({
            label: json.label,
            percentage: json.percentage,
            taxItems: (json.taxItems as JsonObject[]).map(TaxItem.fromJson),
        });
    }

    toJson(): JsonObject {
        return {
            label: this.label,
            percentage: this.percentage,
            taxItems: this.taxItems.map(item => item.toJson()),
        };
    }

    getTotalTax(): Amount {
        const totalValue = this.taxItems.reduce((sum, item) => sum + item.amount.value, 0);
        return Amount.fromValue(totalValue);
    }
}
