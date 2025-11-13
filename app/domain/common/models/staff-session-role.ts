import type { JsonObject } from "@/core/types/json";
import { StaffRoleBase } from "./staff-role-base";
import type { StaffRoleType } from "./staff-role-type";

export class StaffSessionRole {

    public readonly role: StaffRoleBase;
    public readonly permissions: string[];

    constructor({ role, permissions }: { role: StaffRoleBase; permissions: string[]; }) {
        this.role = role;
        this.permissions = permissions;
    }

    get id(): number {
        return this.role.id;
    }

    get type(): StaffRoleType {
        return this.role.type;
    }

    get name(): string {
        return this.role.name;
    }

    hasPermission(id: string): boolean {
        return this.permissions.includes(id);
    }

    static fromJson(json: JsonObject): StaffSessionRole {
        return new StaffSessionRole({
            role: StaffRoleBase.fromJson(json.role),
            permissions: json.permissions,
        });
    }

    toJson(): JsonObject {
        return {
            role: this.role.toJson(),
            permissions: this.permissions,
        };
    }

}