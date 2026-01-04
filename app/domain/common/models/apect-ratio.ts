import type { JsonObject } from "@/core/types/json";
import {z} from "zod";

export const AspectRatioSchema = z.object({
    width: z.number(),
    height: z.number(),
});

export type AspectRatio = z.infer<typeof AspectRatioSchema>;