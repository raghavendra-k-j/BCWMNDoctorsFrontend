import { makeObservable, observable, action, computed } from "mobx";
import { UserListItem } from "@/domain/usermgmt/models/user-list-item";
import { DoctorItem } from "@/domain/usermgmt/models/doctor-item";
import { PageInfo } from "@/domain/common/models/page-info";
import { QueryUsersReq, QueryDoctorsReq } from "@/domain/usermgmt/models/query-users-models";
import { queryUsers, queryDoctors } from "@/domain/usermgmt/services/users-service";
import { DataState } from "@/ui/utils/data-state";
import { AppError } from "@/core/error/app-error";

export type UserTypeFilter = 'all' | 'doctors';

export type UsersData = {
    items: UserListItem[] | DoctorItem[];
    pageInfo: PageInfo;
};

export class AdminUsersListStore {
    userType: UserTypeFilter = 'all';
    searchQuery: string = '';
    currentPage: number = 0; // 0-based for API
    pageSize: number = 10;
    dataState: DataState<UsersData> = DataState.init<UsersData>();

    constructor() {
        makeObservable(this, {
            userType: observable,
            searchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            dataState: observable.ref,
            currentItems: computed,
            totalPages: computed,
            hasData: computed,
            setUserType: action,
            setSearchQuery: action,
            setPage: action,
            setPageSize: action,
            loadData: action,
        });

        this.loadData();
    }

    get currentItems(): UserListItem[] | DoctorItem[] {
        return this.dataState.ifLoadedOr({
            loaded: (data) => data.items,
            or: () => [],
        });
    }

    get totalPages(): number {
        return this.dataState.ifLoadedOr({
            loaded: (data) => data.pageInfo.totalPages,
            or: () => 0,
        });
    }

    get hasData(): boolean {
        return this.currentItems.length > 0;
    }

    setUserType(userType: UserTypeFilter) {
        this.userType = userType;
        this.currentPage = 0;
        this.loadData();
    }

    setSearchQuery(query: string) {
        this.searchQuery = query;
        this.currentPage = 0;
        this.loadData();
    }

    setPage(page: number) {
        this.currentPage = page;
        this.loadData();
    }

    setPageSize(size: number) {
        this.pageSize = size;
        this.currentPage = 0;
        this.loadData();
    }

    async loadData() {
        this.dataState = DataState.loading<UsersData>();
        try {
            let items: UserListItem[] | DoctorItem[];
            let pageInfo: PageInfo;

            if (this.userType === 'all') {
                const req = new QueryUsersReq({
                    page: this.currentPage,
                    size: this.pageSize,
                    search: this.searchQuery || null,
                });
                const res = await queryUsers(req);
                items = res.users;
                pageInfo = res.pageInfo;
            } else {
                const req = new QueryDoctorsReq({
                    page: this.currentPage,
                    size: this.pageSize,
                    search: this.searchQuery || null,
                });
                const res = await queryDoctors(req);
                items = res.doctors;
                pageInfo = res.pageInfo;
            }

            this.dataState = DataState.data<UsersData>({ items, pageInfo });
        } catch (error) {
            console.error('Failed to load users/doctors:', error);
            this.dataState = DataState.error<UsersData>(AppError.fromAny(error));
        }
    }
}