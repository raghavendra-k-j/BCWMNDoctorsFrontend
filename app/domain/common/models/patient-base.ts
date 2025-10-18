import type { JsonObject } from "@/core/types/json";
import type { PatientId } from "@/domain/common/types/patient-id";

export class PatientBase {
    public readonly id: PatientId;
    public readonly name: string;

    constructor({ id, name }: { id: PatientId; name: string }) {
        this.id = id;
        this.name = name;
    }

    static fromJson(json: JsonObject): PatientBase {
        return new PatientBase({
            id: json.id as PatientId,
            name: json.name as string
        });
    }
}