import { z } from "zod";
import { AddressPolicySchema } from "./address-policy";
import { ContactDetailsPolicySchema } from "./contact-details-policy";

export const CommonFormPolicySchema = z.object({
    addressPolicy: AddressPolicySchema,
    contactDetailsPolicy: ContactDetailsPolicySchema,
});

export type CommonFormPolicy = z.infer<typeof CommonFormPolicySchema>;
