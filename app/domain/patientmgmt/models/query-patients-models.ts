import { PageInfo } from "../../common/models/page-info";
import { PatientListItem } from "./patient-list-item";

export type QueryPatientsReq = {
    searchQuery?: string;
    page: number;
    pageSize: number;
}

export type QueryPatientsRes = {
    items: PatientListItem[];
    pageInfo: PageInfo;
}