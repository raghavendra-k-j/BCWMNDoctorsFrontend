import { z } from "zod";
import { SortCriteriaSchema } from "@/domain/common/models/sort-criteria";
import { ImageUploadPolicySchema } from "@/domain/common/models/image-upload-policy";
import { CommonFormPolicySchema } from "@/domain/common/models/common-form-policy";
import { SearchablePagedReqSchema } from "@/domain/common/models/paged-req";

export const FacilitySortField = z.enum([
    "name",
    "brandName",
    "type",
    "city",
    "createdAt",
    "updatedAt",
    "isActive"
]);

export type FacilitySortField = z.infer<typeof FacilitySortField>;

export const QueryFacilitiesReqSchema = SearchablePagedReqSchema.extend({
    isActive: z.boolean().optional(),
    sort: z.array(SortCriteriaSchema).optional(),
});

export type QueryFacilitiesReq = z.infer<typeof QueryFacilitiesReqSchema>;

export const UpsertFacilityReqSchema = z.object({
    name: z.string(),
    brandName: z.string(),
    type: z.enum(["CLINIC", "HOSPITAL"]),
    addressLine1: z.string(),
    addressLandmark: z.string().nullable().optional(),
    city: z.string(),
    state: z.string(),
    pincode: z.string(),
    country: z.string(),
    contactNumber: z.string(),
    website: z.string().nullable().optional(),
    email: z.string(),
    abbrevation: z.string().nullable().optional(),
    printableName: z.string().nullable().optional(),
    teleconsultationPhone: z.string(),
    adminEmail: z.string().optional(),
    adminPhone: z.string().optional(),
});

export type UpsertFacilityReq = z.infer<typeof UpsertFacilityReqSchema>;

export const CreateFacilityReqSchema = UpsertFacilityReqSchema.extend({
    superAdminPassword: z.string(),
    adminEmail: z.string(),
    adminPhone: z.string(),
    adminPassword: z.string(),
});

export type CreateFacilityReq = z.infer<typeof CreateFacilityReqSchema>;

export const FacilityUpsertPolicySchema = z.object({
    logoUploadPolicy: ImageUploadPolicySchema,
    commonFormPolicy: CommonFormPolicySchema,
    nameMaxLength: z.number(),
    brandNameMaxLength: z.number(),
    abbrevationMaxLength: z.number(),
    printableNameMaxLength: z.number(),
});

export type FacilityUpsertPolicy = z.infer<typeof FacilityUpsertPolicySchema>;
