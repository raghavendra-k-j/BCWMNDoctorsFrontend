import type { JsonObject } from "@/core/types/json";
import { SearchablePagedReqSchema, SearchableReqSchema } from "@/domain/common/models/paged-req";
import { StaffActor } from "@/domain/common/models/staff-actor";
import { StaffRoleType } from "@/domain/common/models/staff-role-type";
import { z } from "zod";

//region Role List Item
export const RoleListItemSchema = z.object({
    roleId: z.string(),
    name: z.string(),
    description: z.string().nullable(),
    type: z.string().transform(val => StaffRoleType.fromValue(val)),
    isActive: z.boolean(),
    isDefault: z.boolean(),
    totalStaff: z.number(),
    createdAt: z.string().transform(val => new Date(val)),
});

export type RoleListItem = z.infer<typeof RoleListItemSchema>;

export function parseRoleListItem(json: JsonObject): RoleListItem {
    return RoleListItemSchema.parse(json);
}


//region Role Detail
export const RoleDetailsSchema = z.object({
    roleId: z.string(),
    type: z.string().transform(val => StaffRoleType.fromValue(val)),
    name: z.string(),
    description: z.string().nullable(),
    isActive: z.boolean(),
    inactivatedAt: z.string().nullable().transform(val => val ? new Date(val) : null),
    inactivatedReason: z.string().nullable(),
    createdAt: z.string().transform(val => new Date(val)),
    creator: z.any().nullable().transform(val => val ? StaffActor.fromJson(val) : null),
    updatedAt: z.string().nullable().transform(val => val ? new Date(val) : null),
    updater: z.any().nullable().transform(val => val ? StaffActor.fromJson(val) : null),
    permissions: z.array(z.string()).transform(val => new Set(val)),
});

export type RoleDetails = z.infer<typeof RoleDetailsSchema>;

export function parseRoleDetails(json: JsonObject): RoleDetails {
    return RoleDetailsSchema.parse(json);
}

//region Query Roles Request
export const QueryRolesReqSchema = SearchablePagedReqSchema.extend({
    isActive: z.boolean().nullable(),
    roleTypes: z.array(z.string()),
});

export type QueryRolesReq = z.infer<typeof QueryRolesReqSchema>;

//region Lookup Roles Request
export const LookupRolesReqSchema = SearchableReqSchema.extend({
    isActive: z.boolean().nullable(),
    roleTypes: z.array(z.string()),
});

export type LookupRolesReq = z.infer<typeof LookupRolesReqSchema>;

//region Upsert Role Request
export const RoleUpsertReqSchema = z.object({
    roleId: z.string().nullable(),
    type: z.string(),
    name: z.string(),
    description: z.string().nullable(),
    permissionIds: z.array(z.string()),
});

export type RoleUpsertReq = z.infer<typeof RoleUpsertReqSchema>;