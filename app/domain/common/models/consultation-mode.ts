import { z } from "zod";

export const ConsultationModeSchema = z.enum([
  "Online",
  "Offline",
]);

export type ConsultationMode = z.infer<typeof ConsultationModeSchema>;

export const CONSULTATION_MODE_OPTIONS: ConsultationMode[] = [
  "Online",
  "Offline",
];
