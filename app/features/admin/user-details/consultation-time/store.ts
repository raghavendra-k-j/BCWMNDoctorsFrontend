import { AppError } from "@/core/error/app-error";
import { QueryWorkingScheduleTemplatesReq, QueryWorkingScheduleTemplatesRes } from "@/domain/availability/models/query-working-schedule-templates-models";
import { DataState } from "@/ui/utils/data-state";
import { debounce } from "@/features/shared/utils/debounce";
import { action, makeObservable, observable, runInAction } from "mobx";
import { queryWorkingScheduleTemplates } from "@/domain/availability/services/availability-service";
import type { UserId } from "@/domain/common/types/user-id";

export class ConsultationTimeStore {
    userId: UserId;
    searchQuery: string = '';
    currentPage: number = 1;
    pageSize: number = 10;
    scheduleListState: DataState<QueryWorkingScheduleTemplatesRes> = DataState.init();

    isUpsertDrawerOpen: boolean = false;
    scheduleId: number | null = null;

    private debouncedLoadList: () => void;

    constructor({ userId }: { userId: UserId }) {
        this.userId = userId;
        makeObservable(this, {
            searchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            scheduleListState: observable.ref,
            isUpsertDrawerOpen: observable,
            changeSearchQuery: action,
            changePageSize: action,
            changePage: action,
            openUpsertDrawer: action,
            closeUpsertDrawer: action,
        });
        this.debouncedLoadList = debounce({ callback: () => this.loadScheduleList() });
    }

    get res(): QueryWorkingScheduleTemplatesRes {
        return this.scheduleListState.value!;
    }

    get items() {
        return this.res.items;
    }

    changeSearchQuery(query: string) {
        this.searchQuery = query;
        this.currentPage = 1;
        this.debouncedLoadList();
    }

    changePageSize(pageSize: number) {
        this.pageSize = pageSize;
        this.currentPage = 1;
        this.loadScheduleList();
    }

    changePage(page: number) {
        this.currentPage = page;
        this.loadScheduleList();
    }

    async loadScheduleList() {
        try {
            runInAction(() => {
                this.scheduleListState = DataState.loading();
            });
            const req: QueryWorkingScheduleTemplatesReq = new QueryWorkingScheduleTemplatesReq({
                page: this.currentPage,
                pageSize: this.pageSize,
                searchQuery: this.searchQuery,
            });
            const res = (await queryWorkingScheduleTemplates(req)).getOrThrow();
            runInAction(() => {
                this.scheduleListState = DataState.data(res);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.scheduleListState = DataState.error(appError);
            });
        }
    }

    onClickEdit(id: number) {
        this.openUpsertDrawer(id);
    }

    onClickDelete(id: number) {
        console.log("Delete schedule clicked for id:", id);
    }

    openUpsertDrawer(id: number | null = null) {
        this.scheduleId = id;
        this.isUpsertDrawerOpen = true;
    }

    closeUpsertDrawer() {
        this.isUpsertDrawerOpen = false;
        this.scheduleId = null;
    }
}
