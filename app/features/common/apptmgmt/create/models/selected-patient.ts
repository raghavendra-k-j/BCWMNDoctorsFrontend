import type { CurrentPatientUser } from "@/domain/common/models/current-patient-user";
import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";
import { z } from "zod";

export interface SelectedPatient {
    patientId: string;
    salutation: string | null;
    name: string;
    phone: string | null;
    email: string | null;
    profilePictureUrl: string | null;
}

export const SelectedPatientSchema = z.object({
    patientId: z.string(),
    salutation: z.string().nullable(),
    name: z.string(),
    phone: z.string().nullable(),
    email: z.string().nullable(),
    profilePictureUrl: z.string().nullable(),
});


export function toSelectedPatient(item: PatientListItem): SelectedPatient {
    return {
        patientId: item.patientId,
        salutation: null,
        name: item.name,
        phone: item.phone,
        email: item.email,
        profilePictureUrl: item.profilePictureUrl,
    };
}

export function fromCurrentPatientUser(user: CurrentPatientUser): SelectedPatient {
    return {
        patientId: user.patientId,
        salutation: null,
        name: user.name,
        phone: user.phone,
        email: user.email,
        profilePictureUrl: user.profilePictureUrl,
    };
}
