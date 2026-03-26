import { z } from "zod";

export enum VerificationMode {
    EMAIL = "EMAIL",
    PHONE = "PHONE"
}

export const VerificationModeSchema = z.enum(VerificationMode);
