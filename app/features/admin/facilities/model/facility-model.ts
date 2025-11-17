import type { JsonObject } from "@/core/types/json";
import { z } from "zod";

// Facility Current Response Model
export type FacilityCurrentResponseProps = {
    facilityId: number;
    facilityCode: string;
    name: string;
    type: string;
    logoUrl: string | null;
    addressLine1: string;
    addressLandmark: string | null;
    city: string;
    state: string;
    pincode: string;
    country: string;
    phone: string;
    website: string | null;
    email: string | null;
}

export class FacilityCurrentResponse {
    public readonly facilityId: number;
    public readonly facilityCode: string;
    public readonly name: string;
    public readonly type: string;
    public readonly logoUrl: string | null;
    public readonly addressLine1: string;
    public readonly addressLandmark: string | null;
    public readonly city: string;
    public readonly state: string;
    public readonly pincode: string;
    public readonly country: string;
    public readonly phone: string;
    public readonly website: string | null;
    public readonly email: string | null;

    constructor(props: FacilityCurrentResponseProps) {
        this.facilityId = props.facilityId;
        this.facilityCode = props.facilityCode;
        this.name = props.name;
        this.type = props.type;
        this.logoUrl = props.logoUrl;
        this.addressLine1 = props.addressLine1;
        this.addressLandmark = props.addressLandmark;
        this.city = props.city;
        this.state = props.state;
        this.pincode = props.pincode;
        this.country = props.country;
        this.phone = props.phone;
        this.website = props.website;
        this.email = props.email;
    }

    static fromJson(json: JsonObject): FacilityCurrentResponse {
        return new FacilityCurrentResponse({
            facilityId: json.facilityId,
            facilityCode: json.facilityCode,
            name: json.name,
            type: json.type,
            logoUrl: json.logoUrl,
            addressLine1: json.addressLine1,
            addressLandmark: json.addressLandmark,
            city: json.city,
            state: json.state,
            pincode: json.pincode,
            country: json.country,
            phone: json.phone,
            website: json.website,
            email: json.email,
        });
    }
}

// Facility Update Request Schema (only editable fields)
export const FacilityUpdateReqSchema = z.object({
    name: z.string().trim().min(1),
    type: z.string(),
    addressLine1: z.string().trim().min(1),
    addressLandmark: z.string().trim().nullable().optional(),
    city: z.string().trim().min(1),
    state: z.string().trim().min(1),
    pincode: z.string().trim().min(1),
    country: z.string().trim().min(1),
    phone: z.string().trim().min(1),
    website: z.string().trim().nullable().optional(),
    email: z.string().trim().nullable().optional(),
});

export type FacilityUpdateReq = z.infer<typeof FacilityUpdateReqSchema>;

// Upload Facility Logo Request Schema
export const UploadFacilityLogoReqSchema = z.object({
    facilityId: z.number(),
    file: z.instanceof(File).nullable(),
});

export type UploadFacilityLogoReq = z.infer<typeof UploadFacilityLogoReqSchema>;