import { SearchablePagedReqSchema } from "@/domain/common/models/paged-req";
import { StaffActor } from "@/domain/common/models/staff-actor";
import { StaffRoleType } from "@/domain/common/models/staff-role-type";
import { z } from "zod";

// Role List Item
export const RoleListItemSchema = z.object({
    id: z.number(),
    name: z.string(),
    description: z.string().nullable(),
    type: z.string().transform(val => StaffRoleType.fromValue(val)),
    isActive: z.boolean(),
    isDefault: z.boolean(),
    totalStaff: z.number(),
    createdAt: z.string().transform(val => new Date(val)),
});

export type RoleListItem = z.infer<typeof RoleListItemSchema>;



// Role Detail
export const RoleDetailsSchema = z.object({
    id: z.number(),
    type: z.string().transform(val => StaffRoleType.fromValue(val)),
    name: z.string(),
    description: z.string().nullable(),
    isActive: z.boolean(),
    activatedAt: z.string().nullable().transform(val => val ? new Date(val) : null),
    inactivatedAt: z.string().nullable().transform(val => val ? new Date(val) : null),
    inactivatedReason: z.string().nullable(),
    createdAt: z.string().transform(val => new Date(val)),
    creator: z.any().nullable().transform(val => val ? StaffActor.fromJson(val) : null),
    updatedAt: z.string().nullable().transform(val => val ? new Date(val) : null),
    updater: z.any().nullable().transform(val => val ? StaffActor.fromJson(val) : null),
    permissions: z.array(z.string()).transform(val => new Set(val)),
});

export type RoleDetails = z.infer<typeof RoleDetailsSchema>;

export const QueryRolesReqSchema = SearchablePagedReqSchema.extend({
    isActive: z.boolean().nullable(),
});

export type QueryRolesReq = z.infer<typeof QueryRolesReqSchema>;

// Lookup Roles Request
export const LookupRolesReqSchema = z.object({
    searchQuery: z.string().nullable(),
    isActive: z.boolean().nullable(),
    types: z.array(z.string()),
});

export type LookupRolesReq = z.infer<typeof LookupRolesReqSchema>;

// Upsert Role Request
export const UpsertRoleReqSchema = z.object({
    id: z.number().nullable(),
    type: z.string(),
    name: z.string(),
    description: z.string().nullable(),
    permissionIds: z.array(z.string()),
});

export type UpsertRoleReq = z.infer<typeof UpsertRoleReqSchema>;