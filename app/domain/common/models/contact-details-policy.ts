import { z } from "zod";

export const ContactDetailsPolicySchema = z.object({
    contactNumberMaxLength: z.number(),
    contactNumberMinLength: z.number().default(10),
    websiteMaxLength: z.number(),
    websiteMinLength: z.number().default(5),
    emailMaxLength: z.number(),
    emailMinLength: z.number().default(5),
});

export type ContactDetailsPolicy = z.infer<typeof ContactDetailsPolicySchema>;
