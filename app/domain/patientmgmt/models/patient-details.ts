import type { JsonObject } from "@/core/types/json";
import { StaffActor } from "@/domain/common/models/staff-actor";

export type PatientDetailsProps = {
    patientId: number;
    facilityId: number;
    branchId: number;
    hospitalNo: string | null;
    name: string;
    dob: Date;
    age: number;
    profilePictureUrl: string | null;
    occupation: string | null;
    phone: string | null;
    phoneSecondary: string | null;
    whatsappNumber: string | null;
    email: string | null;
    addressLine1: string | null;
    addressLine2: string | null;
    city: string | null;
    state: string | null;
    country: string | null;
    pincode: string | null;
    bloodGroup: string | null;
    bloodRhFactor: string | null;
    height: number | null;
    weight: number | null;
    husbandName: string | null;
    husbandOccupation: string | null;
    husbandBloodGroup: string | null;
    husbandBloodRhFactor: string | null;
    emergencyContactName: string | null;
    emergencyContactRelationship: string | null;
    emergencyContactPhone: string | null;
    allergies: string | null;
    riskFactors: string | null;
    planOfManagement: string | null;
    comments: string | null;
    tacAccepted: boolean | null;
    tacAcceptedAt: Date | null;
    isActive: boolean;
    inactivatedAt: Date | null;
    inactivatedReason: string | null;
    createdAt: Date;
    creator: StaffActor;
    updatedAt: Date;
    updater: StaffActor;
}

export class PatientDetails {
    public readonly patientId: number;
    public readonly facilityId: number;
    public readonly branchId: number;
    public readonly hospitalNo: string | null;
    public readonly name: string;
    public readonly dob: Date;
    public readonly age: number;
    public readonly profilePictureUrl: string | null;
    public readonly occupation: string | null;
    public readonly phone: string | null;
    public readonly phoneSecondary: string | null;
    public readonly whatsappNumber: string | null;
    public readonly email: string | null;
    public readonly addressLine1: string | null;
    public readonly addressLine2: string | null;
    public readonly city: string | null;
    public readonly state: string | null;
    public readonly country: string | null;
    public readonly pincode: string | null;
    public readonly bloodGroup: string | null;
    public readonly bloodRhFactor: string | null;
    public readonly height: number | null;
    public readonly weight: number | null;
    public readonly husbandName: string | null;
    public readonly husbandOccupation: string | null;
    public readonly husbandBloodGroup: string | null;
    public readonly husbandBloodRhFactor: string | null;
    public readonly emergencyContactName: string | null;
    public readonly emergencyContactRelationship: string | null;
    public readonly emergencyContactPhone: string | null;
    public readonly allergies: string | null;
    public readonly riskFactors: string | null;
    public readonly planOfManagement: string | null;
    public readonly comments: string | null;
    public readonly tacAccepted: boolean | null;
    public readonly tacAcceptedAt: Date | null;
    public readonly isActive: boolean;
    public readonly inactivatedAt: Date | null;
    public readonly inactivatedReason: string | null;
    public readonly createdAt: Date;
    public readonly creator: StaffActor;
    public readonly updatedAt: Date;
    public readonly updater: StaffActor;

    constructor(props: PatientDetailsProps) {
        this.patientId = props.patientId;
        this.facilityId = props.facilityId;
        this.branchId = props.branchId;
        this.hospitalNo = props.hospitalNo;
        this.name = props.name;
        this.dob = props.dob;
        this.age = props.age;
        this.profilePictureUrl = props.profilePictureUrl;
        this.occupation = props.occupation;
        this.phone = props.phone;
        this.phoneSecondary = props.phoneSecondary;
        this.whatsappNumber = props.whatsappNumber;
        this.email = props.email;
        this.addressLine1 = props.addressLine1;
        this.addressLine2 = props.addressLine2;
        this.city = props.city;
        this.state = props.state;
        this.country = props.country;
        this.pincode = props.pincode;
        this.bloodGroup = props.bloodGroup;
        this.bloodRhFactor = props.bloodRhFactor;
        this.height = props.height;
        this.weight = props.weight;
        this.husbandName = props.husbandName;
        this.husbandOccupation = props.husbandOccupation;
        this.husbandBloodGroup = props.husbandBloodGroup;
        this.husbandBloodRhFactor = props.husbandBloodRhFactor;
        this.emergencyContactName = props.emergencyContactName;
        this.emergencyContactRelationship = props.emergencyContactRelationship;
        this.emergencyContactPhone = props.emergencyContactPhone;
        this.allergies = props.allergies;
        this.riskFactors = props.riskFactors;
        this.planOfManagement = props.planOfManagement;
        this.comments = props.comments;
        this.tacAccepted = props.tacAccepted;
        this.tacAcceptedAt = props.tacAcceptedAt;
        this.isActive = props.isActive;
        this.inactivatedAt = props.inactivatedAt;
        this.inactivatedReason = props.inactivatedReason;
        this.createdAt = props.createdAt;
        this.creator = props.creator;
        this.updatedAt = props.updatedAt;
        this.updater = props.updater;
    }

    static fromJson(json: JsonObject): PatientDetails {
        return new PatientDetails({
            patientId: json.patientId,
            facilityId: json.facilityId,
            branchId: json.branchId,
            hospitalNo: json.hospitalNo,
            name: json.name,
            dob: new Date(json.dob),
            age: json.age,
            profilePictureUrl: json.profilePictureUrl,
            occupation: json.occupation,
            phone: json.phone,
            phoneSecondary: json.phoneSecondary,
            whatsappNumber: json.whatsappNumber,
            email: json.email,
            addressLine1: json.addressLine1,
            addressLine2: json.addressLine2,
            city: json.city,
            state: json.state,
            country: json.country,
            pincode: json.pincode,
            bloodGroup: json.bloodGroup,
            bloodRhFactor: json.bloodRhFactor,
            height: json.height,
            weight: json.weight,
            husbandName: json.husbandName,
            husbandOccupation: json.husbandOccupation,
            husbandBloodGroup: json.husbandBloodGroup,
            husbandBloodRhFactor: json.husbandBloodRhFactor,
            emergencyContactName: json.emergencyContactName,
            emergencyContactRelationship: json.emergencyContactRelationship,
            emergencyContactPhone: json.emergencyContactPhone,
            allergies: json.allergies,
            riskFactors: json.riskFactors,
            planOfManagement: json.planOfManagement,
            comments: json.comments,
            tacAccepted: json.tacAccepted,
            tacAcceptedAt: json.tacAcceptedAt ? new Date(json.tacAcceptedAt) : null,
            isActive: json.isActive,
            inactivatedAt: json.inactivatedAt ? new Date(json.inactivatedAt) : null,
            inactivatedReason: json.inactivatedReason,
            createdAt: new Date(json.createdAt),
            creator: StaffActor.fromJson(json.creator),
            updatedAt: new Date(json.updatedAt),
            updater: StaffActor.fromJson(json.updater),
        });
    }
}

