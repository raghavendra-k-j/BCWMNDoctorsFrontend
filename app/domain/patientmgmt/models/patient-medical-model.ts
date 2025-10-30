import type { JsonObject } from "@/core/types/json";

export type PatientMedicalListProps = {
  pasthistory: string;
  personalhistory: string;
  familyhistory: string;
  presentmedication: string;
};

export class PatientMedicalListItem {
  public readonly pasthistory: string | undefined;
  public readonly personalhistory: string | undefined;
  public readonly familyhistory: string | undefined;
  public readonly presentmedication: string | undefined;

  constructor(props: PatientMedicalListProps) {
    Object.assign(this, props);
  }

  static fromJson(json: JsonObject): PatientMedicalListItem {
    return new PatientMedicalListItem({
      pasthistory: json.pasthistory as string,
      personalhistory: json.personalhistory as string,
      familyhistory: json.familyhistory as string,
      presentmedication: json.presentmedication as string,
    });
  }
}
