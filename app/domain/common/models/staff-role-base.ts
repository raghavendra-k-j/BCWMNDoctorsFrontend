import { z } from "zod";
import { StaffRoleType } from "./staff-role-type";

// Zod schema for StaffRoleBase JSON
export const StaffRoleBaseJsonSchema = z.object({
    roleId: z.string(),
    type: z.string(),
    isSuperAdmin: z.boolean().nullable().default(false),
    name: z.string(),
});

/**
 * Base class to hold the minimal details about role of the staff user.
 */
export class StaffRoleBase {
    public readonly roleId: string;
    public readonly type: StaffRoleType;
    public readonly isSuperAdmin: boolean;
    public readonly name: string;

    constructor({ roleId, type, isSuperAdmin, name }: { roleId: string; type: StaffRoleType; isSuperAdmin: boolean; name: string; }) {
        this.roleId = roleId;
        this.type = type;
        this.isSuperAdmin = isSuperAdmin;
        this.name = name;
    }

    static fromJson(json: unknown): StaffRoleBase {
        const parsed = StaffRoleBaseJsonSchema.parse(json);
        return new StaffRoleBase({
            roleId: parsed.roleId,
            type: StaffRoleType.fromValue(parsed.type),
            isSuperAdmin: parsed.isSuperAdmin,
            name: parsed.name
        });
    }

}