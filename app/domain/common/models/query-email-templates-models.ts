import type { PageInfo } from "./page-info";
import type { EmailTemplateListItem } from "./email-template-list-item";
import type { EmailTemplateStatus } from "./email-template-status";
import type { EmailTemplateUseCase } from "./email-template-use-case";

/**
 * Query Email Templates Request
 */
export class QueryEmailTemplatesReq {
    page: number;
    pageSize: number;
    searchQuery: string;
    useCase: EmailTemplateUseCase | null;
    status: EmailTemplateStatus | null;

    constructor(data: {
        page: number;
        pageSize: number;
        searchQuery: string;
        useCase: EmailTemplateUseCase | null;
        status: EmailTemplateStatus | null;
    }) {
        this.page = data.page;
        this.pageSize = data.pageSize;
        this.searchQuery = data.searchQuery;
        this.useCase = data.useCase;
        this.status = data.status;
    }
}

/**
 * Query Email Templates Response
 */
export class QueryEmailTemplatesRes {
    items: EmailTemplateListItem[];
    pageInfo: PageInfo;

    constructor(data: { items: EmailTemplateListItem[]; pageInfo: PageInfo }) {
        this.items = data.items;
        this.pageInfo = data.pageInfo;
    }
}
