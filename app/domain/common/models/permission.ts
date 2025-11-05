import { z } from "zod";

// Permission
export const PermissionSchema = z.object({
    id: z.string(),
    name: z.string(),
    description: z.string().nullable(),
    implicitIds: z.array(z.string()),
});

export type Permission = z.infer<typeof PermissionSchema>;

// Permission Group
export const PermissionGroupSchema = z.object({
    id: z.string(),
    name: z.string(),
    permissions: z.array(PermissionSchema),
});

export type PermissionGroup = z.infer<typeof PermissionGroupSchema>;