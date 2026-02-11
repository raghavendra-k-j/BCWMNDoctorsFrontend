import { z } from 'zod';

export const DoctorInfoSchema = z.object({
    doctorId: z.coerce.string(),
    salutation: z.string().nullable(),
    firstName: z.string(),
    lastName: z.string().nullable(),
    username: z.string().nullable(),
    email: z.string().nullable(),
    phone: z.string().nullable(),
    profilePictureUrl: z.string().nullable(),
    showProfilePicture: z.boolean(),
    speciality: z.string().nullable(),
    yearsOfExperience: z.number().nullable(),
});

export type DoctorInfo = z.infer<typeof DoctorInfoSchema>;

export const SlotInfoSchema = z.object({
    slotId: z.coerce.string(),
    startsAt: z.string().transform(str => new Date(str)),
    endsAt: z.string().transform(str => new Date(str)),
});

export type SlotInfo = z.infer<typeof SlotInfoSchema>;

export const DoctorSlotListItemSchema = z.object({
    doctor: DoctorInfoSchema,
    slots: z.array(SlotInfoSchema),
});

export type DoctorSlotListItem = z.infer<typeof DoctorSlotListItemSchema>;
