import { StaffActor } from "@/domain/common/models/staff-actor"
import { z } from "zod"

export const DoctorFeeDetailsSchema = z.object({
    feeId: z.string(),
    doctorId: z.string(),
    feeType: z.string(),
    amount: z.number(),
    isCustom: z.boolean(),
    minAmount: z.number().nullable(),
    maxAmount: z.number().nullable(),
    displayOrder: z.number(),
    isDefault: z.boolean(),
    isActive: z.boolean(),
    inactivatedAt: z.string().nullable().transform(val => (val ? new Date(val) : null)),
    inactivatedReason: z.string().nullable(),
    createdAt: z.string().transform(val => new Date(val)),
    creator: z.unknown().transform(val => StaffActor.fromJson(val)),
    updatedAt: z.string().nullable().transform(val => (val ? new Date(val) : null)),
    updater: z.unknown().nullable().transform(val => (val ? StaffActor.fromJson(val) : null)),
})

export type DoctorFeeDetails = z.infer<typeof DoctorFeeDetailsSchema>
