import { z } from "zod";
import { StaffRoleBase, StaffRoleBaseJsonSchema } from "./staff-role-base";
import type { StaffRoleType } from "./staff-role-type";

/*
* Code Review: COMPLETED
*/
export const StaffSessionRoleJsonSchema = z.object({
    role: StaffRoleBaseJsonSchema,
    permissions: z.array(z.string()),
    isSuperAdmin: z.boolean(),
});

export class StaffSessionRole {

    public readonly role: StaffRoleBase;
    public readonly permissions: string[];
    public readonly isSuperAdmin: boolean;

    constructor({ role, permissions, isSuperAdmin }: { role: StaffRoleBase; permissions: string[]; isSuperAdmin: boolean; }) {
        this.role = role;
        this.permissions = permissions;
        this.isSuperAdmin = isSuperAdmin;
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

    hasAnyPermission(ids: string[]): boolean {
        return ids.some(id => this.permissions.includes(id));
    }

    static fromJson(json: unknown): StaffSessionRole {
        const parsed = StaffSessionRoleJsonSchema.parse(json);
        return new StaffSessionRole({
            role: StaffRoleBase.fromJson(parsed.role),
            permissions: parsed.permissions,
            isSuperAdmin: parsed.isSuperAdmin,
        });
    }
}