import type { JsonObject } from "@/core/types/json";

export class ConsultationType {
    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: { value: string; label: string }) {
        this.value = value;
        this.label = label;
    }

    static fromJSON(json: JsonObject): ConsultationType {
        return new ConsultationType({
            value: json.value,
            label: json.label
        });
    }
}