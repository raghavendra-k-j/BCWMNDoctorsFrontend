import type { JsonObject } from "@/core/types/json";
import type { PatientProfileNumber } from "../services/patient-profile-services";

// --- Type for API / props mapping ---
export type PatientListItemProps = {
  id: PatientProfileNumber;
  name?: string;
  phonePrimary?: string;
  phoneSecondary?: string;
  whatsappNumber?: string;
  email?: string;
  dob?: string;
  age?: string;
  height?: string;
  weight?: string;
  occupation?: string;

  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  pincode?: string;
  state?: string;
  country?: string;

  hospitalName?: string;
  bloodGroup?: string;
  consultingIncharge?: string;
  menstrualCycle?: string;
  pregnancyStatus?: string;

  allergies?: string;
  risks?: string;
  planOfManagement?: string;
  comments?: string;

  profilePic?: string; // image URL or filename
};

// --- Main model class ---
export class PatientProfileListItem {
  public readonly id?: PatientProfileNumber;
  public readonly name?: string;
  public readonly phonePrimary?: string;
  public readonly phoneSecondary?: string;
  public readonly whatsappNumber?: string;
  public readonly email?: string;
  public readonly dob?: string;
  public readonly age?: string;
  public readonly height?: string;
  public readonly weight?: string;
  public readonly occupation?: string;

  public readonly addressLine1?: string;
  public readonly addressLine2?: string;
  public readonly city?: string;
  public readonly pincode?: string;
  public readonly state?: string;
  public readonly country?: string;

  public readonly hospitalName?: string;
  public readonly bloodGroup?: string;
  public readonly consultingIncharge?: string;
  public readonly menstrualCycle?: string;
  public readonly pregnancyStatus?: string;

  public readonly allergies?: string;
  public readonly risks?: string;
  public readonly planOfManagement?: string;
  public readonly comments?: string;

  public readonly profilePic?: string;

  constructor(props: PatientListItemProps) {
    Object.assign(this, props);
  }

  static fromJson(json: JsonObject): PatientProfileListItem {
    return new PatientProfileListItem({
      id: json.registrationNumber as PatientProfileNumber,
      name: json.name as string,
      phonePrimary: json.phonePrimary as string,
      phoneSecondary: json.phoneSecondary as string,
      whatsappNumber: json.whatsappNumber as string,
      email: json.email as string,
      dob: json.dob as string,
      age: json.age as string,
      height: json.height as string,
      weight: json.weight as string,
      occupation: json.occupation as string,

      addressLine1: json.addressLine1 as string,
      addressLine2: json.addressLine2 as string,
      city: json.city as string,
      pincode: json.pincode as string,
      state: json.state as string,
      country: json.country as string,

      hospitalName: json.hospitalName as string,
      bloodGroup: json.bloodGroup as string,
      consultingIncharge: json.consultingIncharge as string,
      menstrualCycle: json.menstrualCycle as string,
      pregnancyStatus: json.pregnancyStatus as string,

      allergies: json.allergies as string,
      risks: json.risks as string,
      planOfManagement: json.planOfManagement as string,
      comments: json.comments as string,

      profilePic: json.profilePic as string,
    });
  }
}
