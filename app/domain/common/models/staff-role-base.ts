import { z } from "zod";
import { StaffRoleType } from "./staff-role-type";

// Zod schema for StaffRoleBase JSON
export const StaffRoleBaseJsonSchema = z.object({
    roleId: z.string(),
    type: z.string(),
    name: z.string(),
});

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

    static fromJson(json: unknown): StaffRoleBase {
        const parsed = StaffRoleBaseJsonSchema.parse(json);
        return new StaffRoleBase({
            roleId: parsed.roleId,
            type: StaffRoleType.fromValue(parsed.type),
            name: parsed.name
        });
    }

}