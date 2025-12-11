import type { JsonObject } from "@/core/types/json";
import { z } from "zod";

export const DoctorConsultationFeeSchema = z.object({
  doctorConsultationFeeId: z.string(),
  doctorId: z.string().nullable(),
  apptTypeId: z.string().nullable(),
  feeAmount: z.number(),
  minAmount: z.number(),
  maxAmount: z.number(),
});

export type DoctorConsultationFee = z.infer<typeof DoctorConsultationFeeSchema>;

export function parseDoctorConsultationFee(json: JsonObject): DoctorConsultationFee {
  return DoctorConsultationFeeSchema.parse(json);
}