import type { JsonObject } from "@/core/types/json";
import { StaffRoleType } from "./staff-role-type";

/**
 * Base class to hold the minimal details about role of the staff user.
 */
export class StaffRoleBase {
    public readonly roleId: string;
    public readonly type: StaffRoleType;
    public readonly name: string;

    constructor({ roleId, type, name }: { roleId: string; type: StaffRoleType; name: string; }) {
        this.roleId = roleId;
        this.type = type;
        this.name = name;
    }

    static fromJson(json: JsonObject): StaffRoleBase {
        return new StaffRoleBase({
            roleId: json.roleId,
            type: StaffRoleType.fromValue(json.type),
            name: json.name
        });
    }

    toJson(): JsonObject {
        return {
            roleId: this.roleId,
            name: this.name,
            type: this.type.value
        };
    }

}