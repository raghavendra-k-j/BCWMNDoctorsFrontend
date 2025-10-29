import type { JsonObject } from "@/core/types/json";
import { AdminRoleType } from "./user-role-type";

/**
 * Base class to hold the minimal details about the role of the admin user.
 */
export class UserRoleBase {
    public readonly id: number;
    public readonly type: AdminRoleType;
    public readonly name: string;

    constructor({ id, type, name }: { id: number; type: AdminRoleType; name: string }) {
        this.id = id;
        this.type = type;
        this.name = name;
    }

    static fromJson(json: JsonObject): UserRoleBase {
        return new UserRoleBase({
            id: json.id,
            type: AdminRoleType.fromValue(json.type),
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