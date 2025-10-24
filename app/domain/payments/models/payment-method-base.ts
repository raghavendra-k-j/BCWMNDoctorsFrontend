import type { JsonObject } from "@/core/types/json";

export type PaymentMethodBaseProps = {
    name: string;
};

export class PaymentMethodBase {
    public readonly name: string;

    constructor(props: PaymentMethodBaseProps) {
        this.name = props.name;
    }

    static fromJson(json: JsonObject): PaymentMethodBase {
        return new PaymentMethodBase({
            name: json.name,
        });
    }

    toJson(): JsonObject {
        return {
            name: this.name,
        };
    }
}