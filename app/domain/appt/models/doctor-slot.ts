import { z } from 'zod';

export const DoctorInfoSchema = z.object({
    doctorId: z.number().transform(n => n.toString()),
    firstName: z.string(),
    lastName: z.string().nullable(),
    username: z.string().nullable(),
    email: z.string().nullable(),
    phone: z.string().nullable(),
    profilePictureUrl: z.string().nullable(),
    showProfilePicture: z.boolean(),
    specialization: z.string().nullable(),
    yearsOfExperience: z.preprocess((val) => (val === null ? 0 : val), z.number()),
});

export type DoctorInfo = z.infer<typeof DoctorInfoSchema>;

export const SlotInfoSchema = z.object({
    slotId: z.number().transform(n => n.toString()),
    startsAt: z.string().transform(str => new Date(str)),
    endsAt: z.string().transform(str => new Date(str)),
    status: z.string(),
});

export type SlotInfo = z.infer<typeof SlotInfoSchema>;

export const DoctorSlotListItemSchema = z.object({
    doctor: DoctorInfoSchema,
    slots: z.array(SlotInfoSchema),
});

export type DoctorSlotListItem = z.infer<typeof DoctorSlotListItemSchema>;
