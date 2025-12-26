import { z } from "zod";
import { UserType } from "@/domain/common/models/user-type";
import type { LoginRes } from "@/domain/common/models/login-res";


export const AccountSetupDataSchema = z.object({
    name: z.string(),
    setupCompleted: z.boolean(),
    userType: z.string().transform((val) => UserType.requireFromValue(val)),
    staffId: z.coerce.string().nullable().optional(),
    patientId: z.coerce.string().nullable().optional(),
    isTokenExpired: z.boolean().nullable().optional().transform(val => !!val),
    maskedEmail: z.string().nullable().optional(),
    maskedPhone: z.string().nullable().optional(),
    maskedWhatsApp: z.string().nullable().optional(),
});

export type AccountSetupData = z.infer<typeof AccountSetupDataSchema>;


export interface AccountSetupReq {
    accountSetupToken: {
        facilityId: number;
        token: string;
        emailToken: string | null;
    };
    password: string;
}

export interface AccountSetupRes {
    userType: string;
    staffLoginRes: LoginRes | null;
    patientLoginRes: LoginRes | null;
}
