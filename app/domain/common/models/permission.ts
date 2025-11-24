import type { JsonObject } from "@/core/types/json";
import { z } from "zod";

// Permission
export const PermissionSchema = z.object({
    permissionId: z.string(),
    name: z.string(),
    description: z.string().nullable().optional(),
    implicitIds: z.array(z.string()).optional().default([]),
});

export type Permission = z.infer<typeof PermissionSchema>;

export function parsePermission(json: JsonObject): Permission {
    return PermissionSchema.parse(json);
}


// Permission Group
export const PermissionGroupSchema = z.object({
    permissionGroupId: z.string(),
    name: z.string(),
    permissions: z.array(PermissionSchema),
});

export type PermissionGroup = z.infer<typeof PermissionGroupSchema>;

export function parsePermissionGroup(json: JsonObject): PermissionGroup {
    return PermissionGroupSchema.parse(json);
}
