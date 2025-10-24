import type { JsonObject } from "@/core/types/json";
import { PageInfo } from "@/domain/common/models/page-info";
import { WorkingScheduleTemplate } from "./working-schedule-template";
import { WorkingScheduleWindow } from "./working-schedule-window";

export class QueryWorkingScheduleTemplatesReq {
    public readonly page: number;
    public readonly pageSize: number;
    public readonly searchQuery: string | null;

    constructor({ page, pageSize, searchQuery }: { page: number; pageSize: number; searchQuery: string | null }) {
        this.page = page;
        this.pageSize = pageSize;
        this.searchQuery = searchQuery;
    }

    toJson(): JsonObject {
        return {
            page: this.page,
            pageSize: this.pageSize,
            searchQuery: this.searchQuery
        };
    }
}

export class WorkingScheduleTemplateWithWindows {
    public readonly template: WorkingScheduleTemplate;
    public readonly windows: WorkingScheduleWindow[];

    constructor({ template, windows }: { template: WorkingScheduleTemplate; windows: WorkingScheduleWindow[] }) {
        this.template = template;
        this.windows = windows;
    }

    static fromJson(json: JsonObject): WorkingScheduleTemplateWithWindows {
        return new WorkingScheduleTemplateWithWindows({
            template: WorkingScheduleTemplate.fromJson(json.template),
            windows: json.windows.map((window: JsonObject) => WorkingScheduleWindow.fromJson(window))
        });
    }
}

export class QueryWorkingScheduleTemplatesRes {
    public readonly items: WorkingScheduleTemplateWithWindows[];
    public readonly pageInfo: PageInfo;

    constructor({ items, pageInfo }: { items: WorkingScheduleTemplateWithWindows[]; pageInfo: PageInfo }) {
        this.items = items;
        this.pageInfo = pageInfo;
    }

    static fromJson(json: JsonObject): QueryWorkingScheduleTemplatesRes {
        return new QueryWorkingScheduleTemplatesRes({
            items: json.items.map((item: JsonObject) => WorkingScheduleTemplateWithWindows.fromJson(item)),
            pageInfo: PageInfo.fromJson(json.pageInfo)
        });
    }
}