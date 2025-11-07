import { z } from "zod";

// Permission
export const PermissionSchema = z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    description: z.string().nullable().optional(),
    implicitIds: z.array(z.string()).optional().default([]),
});

export type Permission = z.infer<typeof PermissionSchema>;

// Permission Group
export const PermissionGroupSchema = z.object({
    id: z.string().min(1),
    name: z.string().min(1),
    permissions: z.array(PermissionSchema),
});

export type PermissionGroup = z.infer<typeof PermissionGroupSchema>;
