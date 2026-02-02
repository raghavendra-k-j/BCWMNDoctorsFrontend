import { CommonFormPolicySchema } from "@/domain/common/models/common-form-policy";
import { ImageUploadPolicySchema } from "@/domain/common/models/image-upload-policy";
import { SortCriteriaSchema } from "@/domain/common/models/sort-criteria";
import { z } from "zod";
import { SearchablePagedReqSchema } from "@/domain/common/models/paged-req";

export const BranchSortField = z.enum([
    "name",
    "city",
    "state",
    "type",
    "facilityId",
    "createdAt",
    "updatedAt",
    "isActive"
]);

export type BranchSortField = z.infer<typeof BranchSortField>;

export const QueryBranchesReqSchema = SearchablePagedReqSchema.extend({
    isActive: z.boolean().optional(),
    sort: z.array(SortCriteriaSchema).optional(),
});

export type QueryBranchesReq = z.infer<typeof QueryBranchesReqSchema>;

export const BranchUpsertReqSchema = z.object({
    type: z.enum(["CLINIC", "HOSPITAL"]),
    name: z.string(),
    addressLine1: z.string(),
    addressLandmark: z.string().nullable(),
    city: z.string(),
    state: z.string(),
    pincode: z.string(),
    country: z.string(),
    contactNumber: z.string().nullable(),
    website: z.string().nullable(),
    email: z.string().nullable(),
});

export type BranchUpsertReq = z.infer<typeof BranchUpsertReqSchema>;

export const BranchUpsertPolicySchema = z.object({
    logoUploadPolicy: ImageUploadPolicySchema,
    commonFormPolicy: CommonFormPolicySchema,
    nameMaxLength: z.number(),
    nameMinLength: z.number().default(2),
});

export type BranchUpsertPolicy = z.infer<typeof BranchUpsertPolicySchema>;
