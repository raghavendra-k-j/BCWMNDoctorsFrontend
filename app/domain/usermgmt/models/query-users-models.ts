import type { JsonObject } from "@/core/types/json";
import { PageInfo } from "@/domain/common/models/page-info";
import { UserListItem } from "@/domain/usermgmt/models/user-list-item";
import { DoctorItem } from "@/domain/usermgmt/models/doctor-item";

export class QueryUsersReq {
    public readonly page: number;
    public readonly size: number;
    public readonly search: string | null;

    constructor({ page, size, search }: { page: number; size: number; search: string | null }) {
        this.page = page;
        this.size = size;
        this.search = search;
    }

    toJson(): JsonObject {
        return {
            page: this.page,
            size: this.size,
            search: this.search
        };
    }
}

export class QueryUsersRes {
    public readonly users: UserListItem[];
    public readonly pageInfo: PageInfo;

    constructor({ users, pageInfo }: { users: UserListItem[]; pageInfo: PageInfo }) {
        this.users = users;
        this.pageInfo = pageInfo;
    }

    static fromJson(json: JsonObject): QueryUsersRes {
        return new QueryUsersRes({
            users: json.users.map((item: JsonObject) => UserListItem.fromJson(item)),
            pageInfo: PageInfo.fromJson(json.pageInfo)
        });
    }
}

export class QueryDoctorsReq {
    public readonly page: number;
    public readonly size: number;
    public readonly search: string | null;

    constructor({ page, size, search }: { page: number; size: number; search: string | null }) {
        this.page = page;
        this.size = size;
        this.search = search;
    }

    toJson(): JsonObject {
        return {
            page: this.page,
            size: this.size,
            search: this.search
        };
    }
}

export class QueryDoctorsRes {
    public readonly doctors: DoctorItem[];
    public readonly pageInfo: PageInfo;

    constructor({ doctors, pageInfo }: { doctors: DoctorItem[]; pageInfo: PageInfo }) {
        this.doctors = doctors;
        this.pageInfo = pageInfo;
    }

    static fromJson(json: JsonObject): QueryDoctorsRes {
        return new QueryDoctorsRes({
            doctors: json.doctors.map((item: JsonObject) => DoctorItem.fromJson(item)),
            pageInfo: PageInfo.fromJson(json.pageInfo)
        });
    }
}