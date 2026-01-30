import { z } from "zod";

export const AddressPolicySchema = z.object({
    addressLine1MaxLength: z.number(),
    addressLine1MinLength: z.number().default(3),
    addressLandmarkMaxLength: z.number(),
    addressLandmarkMinLength: z.number().default(2),
    cityMaxLength: z.number(),
    cityMinLength: z.number().default(2),
    stateMaxLength: z.number(),
    stateMinLength: z.number().default(2),
    pincodeMaxLength: z.number(),
    pincodeMinLength: z.number().default(6),
    countryMaxLength: z.number(),
    countryMinLength: z.number().default(2),
});

export type AddressPolicy = z.infer<typeof AddressPolicySchema>;
