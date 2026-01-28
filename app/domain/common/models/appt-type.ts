/**
 * Code Review: COMPLETED
*/
import type { JsonObject } from "@/core/types/json";
import { z } from "zod";

export const ApptTypeSchema = z.object({
  apptTypeId: z.string(),
  name: z.string(),
});

export type ApptType = z.infer<typeof ApptTypeSchema>;

export function parseApptType(json: JsonObject): ApptType {
  return ApptTypeSchema.parse(json);
}