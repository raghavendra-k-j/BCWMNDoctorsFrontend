import { z } from "zod";

export const ConsultationModeSchema = z.enum([
  "ONLINE",
  "OFFLINE",
]);

export type ConsultationMode = z.infer<typeof ConsultationModeSchema>;

export const CONSULTATION_MODE_OPTIONS: ConsultationMode[] = [
  "ONLINE",
  "OFFLINE",
];
