import z from "zod";

export enum NoOptionPosition {
    TOP = "TOP",
    BOTTOM = "BOTTOM",
}

export const NoOptionPositionSchema = z.enum(NoOptionPosition);
