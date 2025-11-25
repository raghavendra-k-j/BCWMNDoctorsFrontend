// import type { JsonObject } from "@/core/types/json";
// import { z } from "zod";

// // Obstetric Summary Response Model
// export type ObstetricSummaryResponseProps = {
//   obsSummaryId?: number | null;
//   branchId?: number | null;
//   patientId: number;
//   gravida: number | null;
//   para: number | null;
//   totalTermBirths: number | null;
//   totalPretermBirths: number | null;
//   totalAbortions: number | null;
//   totalLivingChildren: number | null;
//   totalMiscarriages: number | null;
// };

// export class ObstetricSummaryResponse {
//   public readonly obsSummaryId?: number | null;
//   public readonly branchId?: number | null;
//   public readonly patientId: number;
//   public readonly gravida: number | null;
//   public readonly para: number | null;
//   public readonly totalTermBirths: number | null;
//   public readonly totalPretermBirths: number | null;
//   public readonly totalAbortions: number | null;
//   public readonly totalLivingChildren: number | null;
//   public readonly totalMiscarriages: number | null;

//   constructor(props: ObstetricSummaryResponseProps) {
//     this.obsSummaryId = props.obsSummaryId;
//     this.branchId = props.branchId;
//     this.patientId = props.patientId;
//     this.gravida = props.gravida;
//     this.para = props.para;
//     this.totalTermBirths = props.totalTermBirths;
//     this.totalPretermBirths = props.totalPretermBirths;
//     this.totalAbortions = props.totalAbortions;
//     this.totalLivingChildren = props.totalLivingChildren;
//     this.totalMiscarriages = props.totalMiscarriages;
//   }

//   static fromJson(json: JsonObject): ObstetricSummaryResponse {
//     return new ObstetricSummaryResponse({
//       obsSummaryId: json.obsSummaryId as number | null | undefined,
//       branchId: json.branchId as number | null | undefined,
//       patientId: json.patientId as number,
//       gravida: json.gravida as number | null,
//       para: json.para as number | null,
//       totalTermBirths: json.totalTermBirths as number | null,
//       totalPretermBirths: json.totalPretermBirths as number | null,
//       totalAbortions: json.totalAbortions as number | null,
//       totalLivingChildren: json.totalLivingChildren as number | null,
//       totalMiscarriages: json.totalMiscarriages as number | null
//     });
//   }
// }

// // Obstetric Summary Create Request Schema
// export const ObstetricSummaryCreateReqSchema = z.object({
//   pageNumber: z.number().default(0),
//   pageSize: z.number().default(10),
//   patientId: z.number(),
//   gravida: z.number().nullable().optional(),
//   para: z.number().nullable().optional(),
//   totalTermBirths: z.number().nullable().optional(),
//   totalPretermBirths: z.number().nullable().optional(),
//   totalAbortions: z.number().nullable().optional(),
//   totalLivingChildren: z.number().nullable().optional(),
//   totalMiscarriages: z.number().nullable().optional()
// });

// export type ObstetricSummaryCreateReq = z.infer<
//   typeof ObstetricSummaryCreateReqSchema
// >;

// // Obstetric History Item Response Model
// export type ObstetricHistoryItemProps = {
//   obstetricHistoryId?: number | null;
//   branchId?: number | null;
//   patientId: number;
//   pregnancyNo: number | null;
//   pregnancyYear: string | null;
//   pregnancyOutcome: string | null;
//   gestationalAge: string | null;
//   modeOfDelivery: string | null;
//   babyGender: string | null;
//   babyWeight: string | null;
//   risks: string | null;
//   remarks: string | null;
//   createdAt?: Date;
//   creator?: any;
//   updatedAt?: Date | null;
//   updater?: any;
// };

// export class ObstetricHistoryItem {
//   public readonly obstetricHistoryId?: number | null;
//   public readonly branchId?: number | null;
//   public readonly patientId: number;
//   public readonly pregnancyNo: number | null;
//   public readonly pregnancyYear: string | null;
//   public readonly pregnancyOutcome: string | null;
//   public readonly gestationalAge: string | null;
//   public readonly modeOfDelivery: string | null;
//   public readonly babyGender: string | null;
//   public readonly babyWeight: string | null;
//   public readonly risks: string | null;
//   public readonly remarks: string | null;
//   public readonly createdAt?: Date;
//   public readonly creator?: any;
//   public readonly updatedAt?: Date | null;
//   public readonly updater?: any;

//   constructor(props: ObstetricHistoryItemProps) {
//     this.obstetricHistoryId = props.obstetricHistoryId;
//     this.branchId = props.branchId;
//     this.patientId = props.patientId;
//     this.pregnancyNo = props.pregnancyNo;
//     this.pregnancyYear = props.pregnancyYear;
//     this.pregnancyOutcome = props.pregnancyOutcome;
//     this.gestationalAge = props.gestationalAge;
//     this.modeOfDelivery = props.modeOfDelivery;
//     this.babyGender = props.babyGender;
//     this.babyWeight = props.babyWeight;
//     this.risks = props.risks;
//     this.remarks = props.remarks;
//     this.createdAt = props.createdAt;
//     this.creator = props.creator;
//     this.updatedAt = props.updatedAt;
//     this.updater = props.updater;
//   }

//   static fromJson(json: JsonObject): ObstetricHistoryItem {
//     return new ObstetricHistoryItem({
//       obstetricHistoryId: json.obstetricHistoryId as number | null | undefined,
//       branchId: json.branchId as number | null | undefined,
//       patientId: json.patientId as number,
//       pregnancyNo: json.pregnancyNo as number | null,
//       pregnancyYear: json.pregnancyYear as string | null,
//       pregnancyOutcome: json.pregnancyOutcome as string | null,
//       gestationalAge: json.gestationalAge as string | null,
//       modeOfDelivery: json.modeOfDelivery as string | null,
//       babyGender: json.babyGender as string | null,
//       babyWeight: json.babyWeight as string | null,
//       risks: json.risks as string | null,
//       remarks: json.remarks as string | null
//     });
//   }
// }

// // Obstetric History Create Request Schema
// export const ObstetricHistoryCreateReqSchema = z.object({
//   patientId: z.number(),
//   pregnancyNo: z.number().nullable().optional(),
//   pregnancyYear: z
//     .string()
//     .regex(/^\d{4}$/)
//     .nullable()
//     .optional(),
//   pregnancyOutcome: z.string().nullable().optional(),
//   gestationalAge: z.string().nullable().optional(),
//   modeOfDelivery: z.string().nullable().optional(),
//   babyGender: z.string().nullable().optional(),
//   babyWeight: z.string().nullable().optional(),
//   risks: z.string().nullable().optional(),
//   remarks: z.string().nullable().optional()
// });

// export type ObstetricHistoryCreateReq = z.infer<
//   typeof ObstetricHistoryCreateReqSchema
// >;
import type { JsonObject } from "@/core/types/json";
import { z } from "zod";

// Obstetric Summary Response Model
export type ObstetricSummaryResponseProps = {
  obsSummaryId?: number | null;
  branchId?: number | null;
  patientId: number;
  gravida: number | null;
  para: number | null;
  totalTermBirths: number | null;
  totalPretermBirths: number | null;
  totalAbortions: number | null;
  totalLivingChildren: number | null;
  totalMiscarriages: number | null;
};

export class ObstetricSummaryResponse {
  public readonly obsSummaryId?: number | null;
  public readonly branchId?: number | null;
  public readonly patientId: number;
  public readonly gravida: number | null;
  public readonly para: number | null;
  public readonly totalTermBirths: number | null;
  public readonly totalPretermBirths: number | null;
  public readonly totalAbortions: number | null;
  public readonly totalLivingChildren: number | null;
  public readonly totalMiscarriages: number | null;

  constructor(props: ObstetricSummaryResponseProps) {
    this.obsSummaryId = props.obsSummaryId;
    this.branchId = props.branchId;
    this.patientId = props.patientId;
    this.gravida = props.gravida;
    this.para = props.para;
    this.totalTermBirths = props.totalTermBirths;
    this.totalPretermBirths = props.totalPretermBirths;
    this.totalAbortions = props.totalAbortions;
    this.totalLivingChildren = props.totalLivingChildren;
    this.totalMiscarriages = props.totalMiscarriages;
  }

  static fromJson(json: JsonObject): ObstetricSummaryResponse {
    return new ObstetricSummaryResponse({
      obsSummaryId: json.obsSummaryId as number | null | undefined,
      branchId: json.branchId as number | null | undefined,
      patientId: json.patientId as number,
      gravida: json.gravida as number | null,
      para: json.para as number | null,
      totalTermBirths: json.totalTermBirths as number | null,
      totalPretermBirths: json.totalPretermBirths as number | null,
      totalAbortions: json.totalAbortions as number | null,
      totalLivingChildren: json.totalLivingChildren as number | null,
      totalMiscarriages: json.totalMiscarriages as number | null
    });
  }
}

// Obstetric Summary Create Request Schema
export const ObstetricSummaryCreateReqSchema = z.object({
  pageNumber: z.number().default(0),
  pageSize: z.number().default(10),
  patientId: z.number(),
  gravida: z.number().nullable().optional(),
  para: z.number().nullable().optional(),
  totalTermBirths: z.number().nullable().optional(),
  totalPretermBirths: z.number().nullable().optional(),
  totalAbortions: z.number().nullable().optional(),
  totalLivingChildren: z.number().nullable().optional(),
  totalMiscarriages: z.number().nullable().optional()
});

export type ObstetricSummaryCreateReq = z.infer <
typeof ObstetricSummaryCreateReqSchema>;

// export type ObstetricSummaryCreateReq = z.infer<
//   typeof ObstetricSummaryCreateReqSchema
// >;


// Obstetric History Item Response Model
export type ObstetricHistoryItemProps = {
  obstetricHistoryId?: number | null;
  branchId?: number | null;
  patientId: number;
  pregnancyNo: number | null;
  pregnancyYear: string | null;
  pregnancyOutcome: string | null;
  gestationalAge: string | null;
  modeOfDelivery: string | null;
  babyGender: string | null;
  babyWeight: string | null;
  risks: string | null;
  remarks: string | null;
  createdAt?: Date;
  creator?: any;
  updatedAt?: Date | null;
  updater?: any;
};

export class ObstetricHistoryItem {
  public readonly obstetricHistoryId?: number | null;
  public readonly branchId?: number | null;
  public readonly patientId: number;
  public readonly pregnancyNo: number | null;
  public readonly pregnancyYear: string | null;
  public readonly pregnancyOutcome: string | null;
  public readonly gestationalAge: string | null;
  public readonly modeOfDelivery: string | null;
  public readonly babyGender: string | null;
  public readonly babyWeight: string | null;
  public readonly risks: string | null;
  public readonly remarks: string | null;
  public readonly createdAt?: Date;
  public readonly creator?: any;
  public readonly updatedAt?: Date | null;
  public readonly updater?: any;

  constructor(props: ObstetricHistoryItemProps) {
    this.obstetricHistoryId = props.obstetricHistoryId;
    this.branchId = props.branchId;
    this.patientId = props.patientId;
    this.pregnancyNo = props.pregnancyNo;
    this.pregnancyYear = props.pregnancyYear;
    this.pregnancyOutcome = props.pregnancyOutcome;
    this.gestationalAge = props.gestationalAge;
    this.modeOfDelivery = props.modeOfDelivery;
    this.babyGender = props.babyGender;
    this.babyWeight = props.babyWeight;
    this.risks = props.risks;
    this.remarks = props.remarks;
    this.createdAt = props.createdAt;
    this.creator = props.creator;
    this.updatedAt = props.updatedAt;
    this.updater = props.updater;
  }

  static fromJson(json: JsonObject): ObstetricHistoryItem {
    return new ObstetricHistoryItem({
      obstetricHistoryId: json.obstetricHistoryId as number | null | undefined,
      branchId: json.branchId as number | null | undefined,
      patientId: json.patientId as number,
      pregnancyNo: json.pregnancyNo as number | null,
      pregnancyYear: json.pregnancyYear as string | null,
      pregnancyOutcome: json.pregnancyOutcome as string | null,
      gestationalAge: json.gestationalAge as string | null,
      modeOfDelivery: json.modeOfDelivery as string | null,
      babyGender: json.babyGender as string | null,
      babyWeight: json.babyWeight as string | null,
      risks: json.risks as string | null,
      remarks: json.remarks as string | null
    });
  }
}

// Obstetric History Create Request Schema
export const ObstetricHistoryCreateReqSchema = z.object({
  patientId: z.number(),
  pregnancyNo: z.number().nullable().optional(),
  pregnancyYear: z
    .string()
    .regex(/^\d{4}$/, "Pregnancy year must be a 4-digit year")
    .nullable()
    .optional(),
  pregnancyOutcome: z.string().nullable().optional(),
  gestationalAge: z.string().nullable().optional(),
  modeOfDelivery: z.string().nullable().optional(),
  babyGender: z.string().nullable().optional(),
  babyWeight: z.string().nullable().optional(),
  risks: z.string().nullable().optional(),
  remarks: z.string().nullable().optional()
});

export type ObstetricHistoryCreateReq = z.infer<
  typeof ObstetricHistoryCreateReqSchema
>;

// Obstetric History Update Request Schema (can reuse the same schema)
export const ObstetricHistoryUpdateReqSchema = ObstetricHistoryCreateReqSchema;

export type ObstetricHistoryUpdateReq = z.infer<
  typeof ObstetricHistoryUpdateReqSchema
>;