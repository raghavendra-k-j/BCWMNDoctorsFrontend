import type { JsonObject } from "@/core/types/json";

type ConsultationSpecialtyProps = {
    value: string;
    label: string;
};

export class ConsultationSpecialty {
    public readonly value: string;
    public readonly label: string;

    constructor({ value, label }: ConsultationSpecialtyProps) {
        this.value = value;
        this.label = label;
    }

    static fromJson(json: JsonObject): ConsultationSpecialty {
        return new ConsultationSpecialty({
            value: json.value,
            label: json.label
        });
    }
}