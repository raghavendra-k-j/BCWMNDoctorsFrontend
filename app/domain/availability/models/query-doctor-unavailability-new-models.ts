import type { StaffId } from "@/domain/common/types/staff-id";
import type { PageInfo } from "@/domain/common/models/page-info";
import { DoctorUnavailabilityNew } from "./doctor-unavailability-new";

export type QueryDoctorUnavailabilityNewReqProps = {
    userId: StaffId;
    page: number;
    pageSize: number;
    searchQuery?: string;
};

export class QueryDoctorUnavailabilityNewReq {
    public readonly userId: StaffId;
    public readonly page: number;
    public readonly pageSize: number;
    public readonly searchQuery: string;

    constructor(props: QueryDoctorUnavailabilityNewReqProps) {
        this.userId = props.userId;
        this.page = props.page;
        this.pageSize = props.pageSize;
        this.searchQuery = props.searchQuery || "";
    }
}

export type QueryDoctorUnavailabilityNewResProps = {
    items: DoctorUnavailabilityNew[];
    pageInfo: PageInfo;
};

export class QueryDoctorUnavailabilityNewRes {
    public readonly items: DoctorUnavailabilityNew[];
    public readonly pageInfo: PageInfo;

    constructor(props: QueryDoctorUnavailabilityNewResProps) {
        this.items = props.items;
        this.pageInfo = props.pageInfo;
    }

    static fromJson(json: any): QueryDoctorUnavailabilityNewRes {
        return new QueryDoctorUnavailabilityNewRes({
            items: json.items.map((item: any) => DoctorUnavailabilityNew.fromJson(item)),
            pageInfo: json.pageInfo
        });
    }
}