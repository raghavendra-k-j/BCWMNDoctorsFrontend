import { PagedReqSchema } from "@/domain/common/models/paged-req";
import { z } from "zod";

// Pregnancy List Item (for table display)
export const PregnancyListItemSchema = z.object({
    patientPregId: z.number(),
    patientId: z.number(),
    patientName: z.string().nullable().optional(), // Add if available from API
    lmpDate: z.string().nullable().transform(val => val ? new Date(val) : null),
    eddDate: z.string().nullable().transform(val => val ? new Date(val) : null),
    scanEDD: z.string().nullable().transform(val => val ? new Date(val) : null),
    endDate: z.string().nullable().transform(val => val ? new Date(val) : null),
    outCome: z.string().nullable(),
    createdAt: z.string().transform(val => new Date(val)).optional(),
});

export type PregnancyListItem = z.infer<typeof PregnancyListItemSchema>;

// Pregnancy Details (for edit modal)
export const PregnancyDetailsSchema = z.object({
    patientPregId: z.number(),
    patientId: z.number(),
    lmpDate: z.string().nullable().transform(val => val ? new Date(val) : null),
    eddDate: z.string().nullable().transform(val => val ? new Date(val) : null),
    scanEDD: z.string().nullable().transform(val => val ? new Date(val) : null),
    endDate: z.string().nullable().transform(val => val ? new Date(val) : null),
    outCome: z.string().nullable(),
    createdAt: z.string().nullable().transform(val => val ? new Date(val) : null),
    updatedAt: z.string().nullable().transform(val => val ? new Date(val) : null),
});

export type PregnancyDetails = z.infer<typeof PregnancyDetailsSchema>;

// Query Request (for listing pregnancies with pagination)
export const QueryPregnanciesReqSchema = PagedReqSchema.extend({
    patientId: z.number().optional(), // Optional filter by patient
});

export type QueryPregnanciesReq = z.infer<typeof QueryPregnanciesReqSchema>;

// Upsert Request (for create/update)
export const UpsertPregnancyReqSchema = z.object({
    patientPregId: z.number().nullable(), // null for create, number for update
    patientId: z.number(),
    lmpDate: z.string().nullable(),
    eddDate: z.string().nullable(),
    scanEDD: z.string().nullable(),
    endDate: z.string().nullable(),
    outCome: z.string().nullable(),
    
});

export type UpsertPregnancyReq = z.infer<typeof UpsertPregnancyReqSchema>;

