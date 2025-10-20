import type { JsonObject } from "@/core/types/json";

// -----------------------------
// Type Definitions
// -----------------------------
export type PatientOverviewTimeLineListProps = {
  date: string;
  ga: string;
  weight: number;
  bp: number;
  pulse: string;
  sfh: string;
};

export type PatientOverviewVisitRiskListProps = {
  date: string;
  risk: string;
  plan: string;
  details: string;
};

export type PatientAncSummaryListItemProps = {
  date: string;
  type: string;
  weight: string;
  bp: string;
  pulse: string;
  sfh: string;
  complaintsbypatient: string;
  risksnoted: string;
};

export type PatientTimelineItemProps = {
  date: string;
  age: string;
  weight: string;
  bp: string;
  pulse: string;
  sfh: string;
  risksnoted: string;
};

// -----------------------------
// 1️⃣ Timeline Model
// -----------------------------
export class PatientOverviewTimeLineListItem {
  public readonly date?: string;
  public readonly ga?: string;
  public readonly weight?: number;
  public readonly bp?: Number;
  public readonly pulse?: string;
  public readonly sfh?: string;

  constructor(props: PatientOverviewTimeLineListProps) {
    Object.assign(this, props);
  }

  static fromJson(json: JsonObject): PatientOverviewTimeLineListItem {
    return new PatientOverviewTimeLineListItem({
      date: json.date as string,
      ga: json.ga as string,
      weight: Number(json.weight),
      bp: json.bp as number,
      pulse: json.pulse as string,
      sfh: json.sfh as string,
    });
  }
}

// -----------------------------
// 2️⃣ Visit & Risk Model
// -----------------------------
export class PatientOverviewVisitRiskListItem {
  public readonly date?: string;
  public readonly risk?: string;
  public readonly plan?: string;
  public readonly details?: string;

  constructor(props: PatientOverviewVisitRiskListProps) {
    Object.assign(this, props);
  }

  static fromJson(json: JsonObject): PatientOverviewVisitRiskListItem {
    return new PatientOverviewVisitRiskListItem({
      date: json.date as string,
      risk: json.risk as string,
      plan: json.plan as string,
      details: json.details as string,
    });
  }
}

// -----------------------------
// 3️⃣ ANC Summary Model
// -----------------------------
export class PatientAncSummaryListItem {
  public readonly date?: string;
  public readonly type?: string;
  public readonly weight?: string;
  public readonly bp?: string;
  public readonly pulse?: string;
  public readonly sfh?: string;
  public readonly complaintsbypatient?: string;
  public readonly risksnoted?: string;

  constructor(props: PatientAncSummaryListItemProps) {
    Object.assign(this, props);
  }

  static fromJson(json: JsonObject): PatientAncSummaryListItem {
    return new PatientAncSummaryListItem({
      date: json.date as string,
      type: json.type as string,
      weight: json.weight as string,
      bp: json.bp as string,
      pulse: json.pulse as string,
      sfh: json.sfh as string,
      complaintsbypatient: json.complaintsbypatient as string,
      risksnoted: json.risksnoted as string,
    });
  }
}

// -----------------------------
// 4️⃣ Timeline (ANC History)
// -----------------------------
export class PatientTimelineListItem {
  public readonly date?: string;
  public readonly age?: string;
  public readonly weight?: string;
  public readonly bp?: string;
  public readonly pulse?: string;
  public readonly sfh?: string;
  public readonly risksnoted?: string;

  constructor(props: PatientTimelineItemProps) {
    Object.assign(this, props);
  }

  static fromJson(json: JsonObject): PatientTimelineListItem {
    return new PatientTimelineListItem({
      date: json.date as string,
      age: json.age as string,
      weight: json.weight as string,
      bp: json.bp as string,
      pulse: json.pulse as string,
      sfh: json.sfh as string,
      risksnoted: json.risksnoted as string,
    });
  }
}


// PatientMedicalListProps : PatientOverviewListProps
// PatientMedicalListItem : PatientOverviewListItem
