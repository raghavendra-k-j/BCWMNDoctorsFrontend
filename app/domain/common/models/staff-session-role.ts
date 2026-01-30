import { z } from "zod";
import { StaffRoleBase, StaffRoleBaseJsonSchema } from "./staff-role-base";
import type { StaffRoleType } from "./staff-role-type";

// Zod schema for StaffSessionRole JSON
export const StaffSessionRoleJsonSchema = z.object({
    role: StaffRoleBaseJsonSchema,
    permissions: z.array(z.string()),
});

export class StaffSessionRole {

    public readonly role: StaffRoleBase;
    public readonly permissions: string[];

    constructor({ role, permissions }: { role: StaffRoleBase; permissions: string[]; }) {
        this.role = role;
        this.permissions = permissions;
    }

    get roleId(): string {
        return this.role.roleId;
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

    isSuperAdmin(): boolean {
        return true;
    }

    static fromJson(json: unknown): StaffSessionRole {
        const parsed = StaffSessionRoleJsonSchema.parse(json);
        return new StaffSessionRole({
            role: StaffRoleBase.fromJson(parsed.role),
            permissions: parsed.permissions,
        });
    }

}