import { z } from "zod";
import { AccountSetupStepSchema } from "./account-setup-step";
import { VerificationStepStateSchema } from "./verification-step-state";

export const AccountSetupStateSchema = z.object({
    accountSetupId: z.string(),
    currentStep: AccountSetupStepSchema,
    verificationStepState: VerificationStepStateSchema.nullable(),
});

export type AccountSetupState = z.infer<typeof AccountSetupStateSchema>;
