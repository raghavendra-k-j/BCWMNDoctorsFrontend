import type { JsonObject } from "@/core/types/json";
import { FacilityType } from "@/domain/common/models/facilitytypes";
import { StaffActor } from "@/domain/common/models/staff-actor";
import { z } from "zod";

// Facility Details Model
export type FacilityDetailsProps = {
    id: number;
    facilityName: string;
    facilityType: FacilityType;
    addressLine1: string;
    addressLandmark: string | null;
    city: string;
    state: string;
    pincode: string;
    country: string;
    contactNumber: string;
    website: string | null;
    email: string | null;
    logoUrl: string | null;
    isActive: boolean;
    inactivatedReason: string | null;
    createdAt: Date;
    creator: StaffActor | null;
    updatedAt: Date | null;
    updater: StaffActor | null;
}

export class FacilityDetails {
    public readonly id: number;
    public readonly facilityName: string;
    public readonly facilityType: FacilityType;
    public readonly addressLine1: string;
    public readonly addressLandmark: string | null;
    public readonly city: string;
    public readonly state: string;
    public readonly pincode: string;
    public readonly country: string;
    public readonly contactNumber: string;
    public readonly website: string | null;
    public readonly email: string | null;
    public readonly logoUrl: string | null;
    public readonly isActive: boolean;
    public readonly inactivatedReason: string | null;
    public readonly createdAt: Date;
    public readonly creator: StaffActor | null;
    public readonly updatedAt: Date | null;
    public readonly updater: StaffActor | null;

    constructor(props: FacilityDetailsProps) {
        this.id = props.id;
        this.facilityName = props.facilityName;
        this.facilityType = props.facilityType;
        this.addressLine1 = props.addressLine1;
        this.addressLandmark = props.addressLandmark;
        this.city = props.city;
        this.state = props.state;
        this.pincode = props.pincode;
        this.country = props.country;
        this.contactNumber = props.contactNumber;
        this.website = props.website;
        this.email = props.email;
        this.logoUrl = props.logoUrl;
        this.isActive = props.isActive;
        this.inactivatedReason = props.inactivatedReason;
        this.createdAt = props.createdAt;
        this.creator = props.creator;
        this.updatedAt = props.updatedAt;
        this.updater = props.updater;
    }

    static fromJson(json: JsonObject): FacilityDetails {
        return new FacilityDetails({
            id: json.id,
            facilityName: json.facilityName,
            facilityType: FacilityType.fromValue(json.facilityType),
            addressLine1: json.addressLine1,
            addressLandmark: json.addressLandmark,
            city: json.city,
            state: json.state,
            pincode: json.pincode,
            country: json.country,
            contactNumber: json.contactNumber,
            website: json.website,
            email: json.email,
            logoUrl: json.logoUrl,
            isActive: json.isActive,
            inactivatedReason: json.inactivatedReason,
            createdAt: new Date(json.createdAt),
            creator: json.creator ? StaffActor.fromJson(json.creator) : null,
            updatedAt: json.updatedAt ? new Date(json.updatedAt) : null,
            updater: json.updater ? StaffActor.fromJson(json.updater) : null,
        });
    }
}

// Facility Upsert Request Schema
export const FacilityUpsertReqSchema = z.object({
    id: z.number(),
    facilityName: z.string().transform(val => val.trim()),
    facilityType: z.string(),
    addressLine1: z.string().transform(val => val.trim()),
    addressLandmark: z.string().transform(val => val?.trim() || null).nullable(),
    city: z.string().transform(val => val.trim()),
    state: z.string().transform(val => val.trim()),
    pincode: z.string().transform(val => val.trim()),
    country: z.string().transform(val => val.trim()),
    contactNumber: z.string().transform(val => val.trim()),
    website: z.string().transform(val => val?.trim() || null).nullable(),
    email: z.string().transform(val => val?.trim() || null).nullable(),
    isActive: z.boolean(),
    inactivatedReason: z.string().transform(val => val?.trim() || null).nullable(),
});

export type FacilityUpsertReq = z.infer<typeof FacilityUpsertReqSchema>;

// Upload Facility Logo Request Schema
export const UploadFacilityLogoReqSchema = z.object({
    facilityId: z.number(),
    file: z.instanceof(Blob).nullable(),
});

export type UploadFacilityLogoReq = z.infer<typeof UploadFacilityLogoReqSchema>;