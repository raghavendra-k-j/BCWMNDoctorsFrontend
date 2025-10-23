import type { JsonObject } from "@/core/types/json";
import type { PatientId } from "@/domain/common/types/patient-id";

/* 
Class to hold the basic information of a patient.
Usually used in screens where minimal patient info is required.
*/

type PatientBaseProps = {
    id: PatientId;
    name: string;
    photoUrl: string | null;
}

export class PatientBase {
    public readonly id: PatientId;
    public readonly name: string;
    public readonly photoUrl: string | null;

    constructor(props: PatientBaseProps) {
        this.id = props.id;
        this.name = props.name;
        this.photoUrl = props.photoUrl;
    }

    static fromJson(json: JsonObject): PatientBase {
        return new PatientBase({
            id: json.id as PatientId,
            name: json.name,
            photoUrl: json.photoUrl,
        });
    }
}