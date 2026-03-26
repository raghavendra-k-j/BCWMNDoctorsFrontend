import { AuthTokenSchema } from "@/domain/common/models/auth-token";
import { CurrentUserJsonSchema } from "@/domain/common/models/current-user-json";
import { UserTypeSchema } from "@/domain/common/models/user-type";
import { z } from "zod";

//#region Auth Preflight
export const AuthPreflightReqSchema = z.object({
    facilityId: z.string(),
    userType: UserTypeSchema,
    identifier: z.string(),
});

export type AuthPreflightReq = z.infer<typeof AuthPreflightReqSchema>;

export const AuthPreflightResSchema = z.object({
    accountSetupCompleted: z.boolean(),
    isActive: z.boolean(),
});

export type AuthPreflightRes = z.infer<typeof AuthPreflightResSchema>;
//#endregion

//#region Login
export const LoginReqSchema = z.object({
    identifier: z.string(),
    password: z.string(),
    facilityId: z.string(),
    userType: z.string(),
});

export type LoginReq = z.infer<typeof LoginReqSchema>;


export const LoginResJsonSchema = z.object({
    authToken: AuthTokenSchema,
    user: CurrentUserJsonSchema,
});

export type LoginResJson = z.infer<typeof LoginResJsonSchema>;
//#endregion

//#region Session User
export const SessionUserResSchema = z.object({
    user: CurrentUserJsonSchema,
});

export type SessionUserRes = z.infer<typeof SessionUserResSchema>;
//#endregion



export const TokenLoginReqSchema = z.object({
    token: z.string(),
    facilityId: z.string(),
});

export type TokenLoginReq = z.infer<typeof TokenLoginReqSchema>;

export type CheckAccountReq = {
    identifier: string;
    facilityId: string;
    userType: string;
};

export const CheckAccountResSchema = z.object({
    accountExists: z.boolean(),
    accountSetupCompleted: z.boolean(),
});

export type CheckAccountRes = z.infer<typeof CheckAccountResSchema>;



