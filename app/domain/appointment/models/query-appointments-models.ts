import type { JsonObject } from "@/core/types/json";
import { PageInfo } from "@/domain/common/models/page-info";
import { AppointmentListItem } from "./appointment-list-item";
import { AppointmentPaymentStatus } from "./appointment-payment-status";
import { AppointmentStatus } from "./appointment-status";

export class QueryAppointmentsReq {
    public readonly page: number;
    public readonly pageSize: number;
    public readonly searchQuery: string | null;
    public readonly paymentStatus: AppointmentPaymentStatus | null;
    public readonly status: AppointmentStatus | null;

    constructor({
        page,
        pageSize,
        searchQuery,
        paymentStatus,
        status
    }: {
        page: number;
        pageSize: number;
        searchQuery: string | null;
        paymentStatus: AppointmentPaymentStatus | null;
        status: AppointmentStatus | null;
    }) {
        this.page = page;
        this.pageSize = pageSize;
        this.searchQuery = searchQuery;
        this.paymentStatus = paymentStatus;
        this.status = status;
    }

    toJson(): JsonObject {
        return {
            page: this.page,
            pageSize: this.pageSize,
            searchQuery: this.searchQuery,
            paymentStatus: this.paymentStatus?.value || null,
            status: this.status?.value || null
        };
    }
}

export class QueryAppointmentsRes {
    public readonly items: AppointmentListItem[];
    public readonly pageInfo: PageInfo;

    constructor({ items, pageInfo }: { items: AppointmentListItem[]; pageInfo: PageInfo }) {
        this.items = items;
        this.pageInfo = pageInfo;
    }

    static fromJson(json: JsonObject): QueryAppointmentsRes {
        return new QueryAppointmentsRes({
            items: json.items.map((item: JsonObject) => AppointmentListItem.fromJson(item)),
            pageInfo: PageInfo.fromJson(json.pageInfo)
        });
    }
}