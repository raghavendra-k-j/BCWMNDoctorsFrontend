import type { JsonObject } from "@/core/types/json";
import { StaffRoleType } from "./staff-role-type";

/**
 * Base class to hold the minimal details about role of the staff user.
 */
export class StaffRoleBase {
    public readonly id: number;
    public readonly type: StaffRoleType;
    public readonly name: string;

    constructor({ id, type, name }: { id: number; type: StaffRoleType; name: string }) {
        this.id = id;
        this.type = type;
        this.name = name;
    }

    static fromJson(json: JsonObject): StaffRoleBase {
        return new StaffRoleBase({
            id: json.id,
            type: StaffRoleType.fromValue(json.type),
            name: json.name
        });
    }

    toJson(): JsonObject {
        return {
            id: this.id,
            name: this.name,
            type: this.type.value
        };
    }

}