// import type { JsonObject } from "@/core/types/json";
// import { z } from "zod";

// // Medical History Response Model (matches backend response with correct casing)
// export type MedicalHistoryResponseProps = {
//     medHistoryId?: number | null;
//     branchId?: number | null;
//     patientId: number;
//     pastHistory: string | null;
//     pastHistoryHasRisk: boolean | null;
//     personalHistory: string | null;
//     personalHistoryHasRisk: boolean | null;
//     familyHistory: string | null;
//     familyHistoryHasRisk: boolean | null;
//     presentMedication: string | null;
//     allergies: string | null;
//     surgicalHistory: string | null;
//     // createdAt?: string | null;
//       createdAt: Date;
//     creator?: any;
//     updatedAt?: string | null;
//     updater?: any;
// }

// export class MedicalHistoryResponse {
//     public readonly medHistoryId?: number | null;
//     public readonly branchId?: number | null;
//     public readonly patientId: number;
//     public readonly pastHistory: string | null;
//     public readonly pastHistoryHasRisk: boolean | null;
//     public readonly personalHistory: string | null;
//     public readonly personalHistoryHasRisk: boolean | null;
//     public readonly familyHistory: string | null;
//     public readonly familyHistoryHasRisk: boolean | null;
//     public readonly presentMedication: string | null;
//     public readonly allergies: string | null;
//     public readonly surgicalHistory: string | null;
//     public readonly createdAt?: Date;
//     public readonly creator?: any;
//     public readonly updatedAt?: string | null;
//     public readonly updater?: any;

//     constructor(props: MedicalHistoryResponseProps) {
//         this.medHistoryId = props.medHistoryId;
//         this.branchId = props.branchId;
//         this.patientId = props.patientId;
//         this.pastHistory = props.pastHistory;
//         this.pastHistoryHasRisk = props.pastHistoryHasRisk;
//         this.personalHistory = props.personalHistory;
//         this.personalHistoryHasRisk = props.personalHistoryHasRisk;
//         this.familyHistory = props.familyHistory;
//         this.familyHistoryHasRisk = props.familyHistoryHasRisk;
//         this.presentMedication = props.presentMedication;
//         this.allergies = props.allergies;
//         this.surgicalHistory = props.surgicalHistory;
//         this.createdAt = props.createdAt;
//         this.creator = props.creator;
//         this.updatedAt = props.updatedAt;
//         this.updater = props.updater;
//     }

//     static fromJson(json: JsonObject): MedicalHistoryResponse {
//         return new MedicalHistoryResponse({
//             medHistoryId: json.medHistoryId as number | null | undefined,
//             branchId: json.branchId as number | null | undefined,
//             patientId: json.patientId as number,
//             pastHistory: json.pastHistory as string | null,
//             pastHistoryHasRisk: json.pastHistoryHasRisk as boolean | null,
//             personalHistory: json.personalHistory as string | null,
//             personalHistoryHasRisk: json.personalHistoryHasRisk as boolean | null,
//             familyHistory: json.familyHistory as string | null,
//             familyHistoryHasRisk: json.familyHistoryHasRisk as boolean | null,
//             presentMedication: json.presentMedication as string | null,
//             allergies: json.allergies as string | null,
//             surgicalHistory: json.surgicalHistory as string | null,
//             // createdAt: json.createdAt as string | null | undefined,
//             createdAt: new Date(json.createdAt),
//             creator: json.creator,
//             updatedAt: json.updatedAt as string | null | undefined,
//             updater: json.updater,
//         });
//     }
// }

// // Query Request (for fetching data)
// export type MedicalHistoryQueryReq = {
//     pageNumber?: number;
//     pageSize?: number;
// }

// // Create/Update Request Schema - Try matching backend response casing
// export const MedicalHistoryCreateReqSchema = z.object({
//     // pageNumber: z.number().default(0),
//     // pageSize: z.number().default(10),
//     patientId: z.number(),
//     pastHistory: z.string().nullable().optional(),
//     pastHistoryHasRisk: z.boolean().default(false),
//     personalHistory: z.string().nullable().optional(),
//     personalHistoryHasRisk: z.boolean().default(false),
//     familyHistory: z.string().nullable().optional(),
//     familyHistoryHasRisk: z.boolean().default(false),
//     presentMedication: z.string().nullable().optional(),
//     allergies: z.string().nullable().optional(),
//     surgicalHistory: z.string().nullable().optional(),
// });

// export type MedicalHistoryCreateReq = z.infer<typeof MedicalHistoryCreateReqSchema>;

