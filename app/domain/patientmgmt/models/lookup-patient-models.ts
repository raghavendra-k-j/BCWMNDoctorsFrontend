import type { JsonObject } from "@/core/types/json";
import { PageInfo } from "../../common/models/page-info";
import { PatientLookupItem } from "./patient-lookup-item";

export class PatientsLookupReq {
    page: number;
    pageSize: number;
    searchQuery: string | null;

    constructor({ page, pageSize, searchQuery }: { page: number; pageSize: number; searchQuery: string | null; }) {
        this.page = page;
        this.pageSize = pageSize;
        this.searchQuery = searchQuery;
    }

    toJson(): JsonObject {
        return {
            page: this.page,
            pageSize: this.pageSize,
            searchQuery: this.searchQuery,
        };
    }
}

export class PatientsLookupRes {
    items: PatientLookupItem[];
    pageInfo: PageInfo;

    constructor({ items, pageInfo }: { items: PatientLookupItem[]; pageInfo: PageInfo; }) {
        this.items = items;
        this.pageInfo = pageInfo;
    }

    static fromJson(json: JsonObject): PatientsLookupRes {
        return new PatientsLookupRes({
            items: (json.items as JsonObject[]).map(item => PatientLookupItem.fromJson(item)),
            pageInfo: PageInfo.fromJson(json.pageInfo),
        });
    }
}