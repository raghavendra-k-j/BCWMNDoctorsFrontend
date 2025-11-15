import type { JsonObject } from "@/core/types/json";
import { StaffActor } from "@/domain/common/models/staff-actor";

export type PatientProfileProps = {
    patientId: number;
    name: string;
    dob: Date;
    creator: StaffActor;
}

export class PatientProfile {
    patientId: number;
    name: string;
    dob: Date;
    creator: StaffActor;


    constructor(props: PatientProfileProps) {
        this.patientId = props.patientId;
        this.name = props.name;
        this.dob = props.dob;
        this.creator = props.creator;
    }

    static fromJson(json: JsonObject): PatientProfile {
        return new PatientProfile({
            patientId: json["patientId"],
            name: json["name"],
            dob: new Date(json["dob"]),
            creator: StaffActor.fromJson(json["creator"] as JsonObject),
        });
    }
}