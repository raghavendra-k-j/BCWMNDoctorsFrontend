import type { JsonObject } from "@/core/types/json";
import type { PatientProfileNumber } from "../services/patient-profile-services";

export type PatientListItemProps = {
  registrationNumber: PatientProfileNumber;
  name: string;
  age: number;
  husbandName: string;
  phone: number;
  address: string;
  lmp: Date;
  edd: Date;
  scanEdd: Date;
  gestationalAge: number;
  bloodGroup: string;
  menstrualCycle: string;
  gravida: string;
  para: string;
  allergies: string;
  risks: string;
  comments: string;
};

export class PatientProfileListItem {
  public readonly registrationNumber: PatientProfileNumber;
  public readonly name: string | undefined;
  public readonly age: number | undefined;
  public readonly husbandName: string | undefined;
  public readonly phone: number | undefined;
  public readonly address: string | undefined;
  public readonly lmp: Date | undefined;
  public readonly edd: Date | undefined;
  public readonly scanEdd: Date | undefined;
  public readonly gestationalAge: number | undefined;
  public readonly bloodGroup: string | undefined;
  public readonly menstrualCycle: string | undefined;
  public readonly gravida: string | undefined;
  public readonly para: string | undefined;
  public readonly allergies: string | undefined;
  public readonly risks: string | undefined;
  public readonly comments: string | undefined;

  constructor(props: PatientListItemProps) {
    Object.assign(this, props);
  }

  static fromJson(json: JsonObject): PatientProfileListItem {
    return new PatientProfileListItem({
      registrationNumber: json.registrationNumber as PatientProfileNumber,
      name: json.name as string,
      age: Number(json.age),
      husbandName: json.husbandName as string,
      phone: Number(json.phone),
      address: json.address as string,
      lmp: new Date(json.lmp as string),
      edd: new Date(json.edd as string),
      scanEdd: new Date(json.scanEdd as string),
      gestationalAge: Number(json.gestationalAge),
      bloodGroup: json.bloodGroup as string,
      menstrualCycle: json.menstrualCycle as string,
      gravida: json.gravida as string,
      para: json.para as string,
      allergies: json.allergies as string,
      risks: json.risks as string,
      comments: json.comments as string,
    });
  }
}
