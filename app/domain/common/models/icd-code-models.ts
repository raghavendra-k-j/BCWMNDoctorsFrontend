import { z } from "zod";
import { SearchablePagedReqSchema } from "./paged-req";

export enum IcdSearchColumn {
    TITLE = "title",
    ICD_CODE = "icdCode",
}

export enum IcdSearchMode {
    SIMPLE = "simple",
    ADVANCED = "advanced",
}

export function tryParseIcdSearchMode(value: string | null | undefined): IcdSearchMode | null {
    if (value === IcdSearchMode.SIMPLE) {
        return IcdSearchMode.SIMPLE;
    }
    if (value === IcdSearchMode.ADVANCED) {
        return IcdSearchMode.ADVANCED;
    }
    return null;
}



export function getDefaultSearchMode(): IcdSearchMode {
    return IcdSearchMode.SIMPLE;
}

export function getDefaultSearchColumn(): IcdSearchColumn {
    return IcdSearchColumn.TITLE;
}

export function getDefaultIcdVersion(): string {
    return "11";
}

//#region ICD Code Schema
export const IcdCodeSchema = z.object({
    id: z.coerce.string(),
    icdCode: z.string(),
    title: z.string(),
    icdVersion: z.string(),
});

export type IcdCode = z.infer<typeof IcdCodeSchema>;
//#endregion

//#region Query Request Schema
export const QueryIcdCodesReqSchema = SearchablePagedReqSchema.extend({
    icdVersion: z.string(),
    column: z.enum(['title', 'icdCode']).optional().nullable(),
    mode: z.enum(['simple', 'advanced']).optional().nullable(),
});

export type QueryIcdCodesReq = z.infer<typeof QueryIcdCodesReqSchema>;
//#endregion
