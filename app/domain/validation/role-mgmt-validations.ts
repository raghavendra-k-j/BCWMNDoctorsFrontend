import { z } from "zod";
import { StaffRoleType } from "@/domain/common/models/staff-role-type";

export const roleNameSchema = z
    .string()
    .min(1, "Role name is required")
    .max(50, "Role name must not exceed 50 characters")
    .trim();

export const roleDescriptionSchema = z
    .string()
    .max(255, "Role description must not exceed 255 characters")
    .trim()
    .optional()
    .or(z.literal(""));

export const roleTypeSchemaDynamic = z.enum(
    StaffRoleType.allRoles.map(role => role.value) as [string, ...string[]],
    {
        errorMap: () => ({ message: "Please select a valid role type" })
    }
);


export const upsertRoleFormSchema = z.object({
    name: roleNameSchema,
    type: roleTypeSchema,
    description: roleDescriptionSchema,
});

export type UpsertRoleFormData = z.infer<typeof upsertRoleFormSchema>;
