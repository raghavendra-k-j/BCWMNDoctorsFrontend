import type { JsonObject } from "@/core/types/json";

export type AmountProps = {
    value: number;
};

export class Amount {

    public readonly value: number;

    constructor(props: AmountProps) {
        this.value = props.value;
    }

    static fromJson(json: JsonObject): Amount {
        return new Amount({
            value: json.value,
        });
    }

    toJson(): JsonObject {
        return {
            value: this.value,
        };
    }

    toString(): string {
        return this.value.toString();
    }

    static fromValue(value: number): Amount {
        return new Amount({ value });
    }

}