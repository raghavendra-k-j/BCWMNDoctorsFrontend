import { z } from "zod";

export enum AccountSetupStep {
    PRIMARY_VERIFICATION = "PRIMARY_VERIFICATION",
    SECONDARY_VERIFICATION = "SECONDARY_VERIFICATION",
    PASSWORD_SETUP = "PASSWORD_SETUP",
    DOCTOR_PROFILE_SETUP = "DOCTOR_PROFILE_SETUP",
    COMPLETED = "COMPLETED"
}

export const AccountSetupStepSchema = z.enum(AccountSetupStep);
