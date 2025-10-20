import { AppError } from "@/core/error/app-error";
import { QueryWorkingScheduleTemplatesReq, QueryWorkingScheduleTemplatesRes } from "@/domain/availability/models/query-working-schedule-templates-models";
import { DataState } from "@/ui/utils/data-state";
import { debounce } from "@/features/shared/utils/debounce";
import { action, makeObservable, observable, runInAction } from "mobx";
import { queryWorkingScheduleTemplates } from "@/domain/availability/services/availability-service";

export class DoctorAvailabilityStore {
    searchQuery: string = '';
    currentPage: number = 1;
    pageSize: number = 10;
    templatesListState: DataState<QueryWorkingScheduleTemplatesRes> = DataState.init();

    isUpsertDrawerOpen: boolean = false;
    templateId: number | null = null;

    private debouncedLoadList: () => void;

    constructor() {
        makeObservable(this, {
            searchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            templatesListState: observable.ref,
            isUpsertDrawerOpen: observable,
            changeSearchQuery: action,
            changePageSize: action,
            changePage: action,
            openUpsertDrawer: action,
            closeUpsertDrawer: action,
        });
        this.debouncedLoadList = debounce({ callback: () => this.loadTemplatesList() });
    }

    get res(): QueryWorkingScheduleTemplatesRes {
        return this.templatesListState.value!;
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
        this.loadTemplatesList();
    }

    changePage(page: number) {
        this.currentPage = page;
        this.loadTemplatesList();
    }

    async loadTemplatesList() {
        try {
            runInAction(() => {
                this.templatesListState = DataState.loading();
            });
            const req: QueryWorkingScheduleTemplatesReq = new QueryWorkingScheduleTemplatesReq({
                page: this.currentPage,
                pageSize: this.pageSize,
                searchQuery: this.searchQuery,
            });
            const res = (await queryWorkingScheduleTemplates(req)).getOrThrow();
            runInAction(() => {
                this.templatesListState = DataState.data(res);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.templatesListState = DataState.error(appError);
            });
        }
    }

    onClickEdit(id: number) {
        this.openUpsertDrawer(id);
    }

    onClickDelete(id: number) {
        console.log("Delete template clicked for id:", id);
    }

    openUpsertDrawer(id: number | null = null) {
        this.templateId = id;
        this.isUpsertDrawerOpen = true;
    }

    closeUpsertDrawer() {
        this.isUpsertDrawerOpen = false;
        this.templateId = null;
    }
}