import { PageInfo } from "@/domain/common/models/page-info";
import { DoctorWithSlots } from "./doctor-slot";

export class GetDoctorSlotsReq {
    public readonly appointmentDate: Date;
    public readonly searchQuery: string | null;
    public readonly page: number;
    public readonly pageSize: number;

    constructor({
        appointmentDate,
        searchQuery,
        page,
        pageSize
    }: {
        appointmentDate: Date;
        searchQuery: string | null;
        page: number;
        pageSize: number;
    }) {
        this.appointmentDate = appointmentDate;
        this.searchQuery = searchQuery;
        this.page = page;
        this.pageSize = pageSize;
    }
}

export class GetDoctorSlotsRes {
    public readonly items: DoctorWithSlots[];
    public readonly pageInfo: PageInfo;

    constructor({
        items,
        pageInfo
    }: {
        items: DoctorWithSlots[];
        pageInfo: PageInfo;
    }) {
        this.items = items;
        this.pageInfo = pageInfo;
    }
}