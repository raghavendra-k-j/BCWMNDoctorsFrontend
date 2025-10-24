import { AppError } from "@/core/error/app-error";
import { QueryFacilityUnavailabilityReq, QueryFacilityUnavailabilityRes } from "@/domain/availability/models/query-facility-unavailability-models";
import { DataState } from "@/ui/utils/data-state";
import { debounce } from "@/features/shared/utils/debounce";
import { action, makeObservable, observable, runInAction } from "mobx";
import { queryFacilityUnavailabilities } from "@/domain/availability/services/availability-service";

export class FacilityUnavailabilityStore {
    searchQuery: string = '';
    currentPage: number = 1;
    pageSize: number = 10;
    unavailabilityListState: DataState<QueryFacilityUnavailabilityRes> = DataState.init();

    isUpsertDrawerOpen: boolean = false;
    unavailabilityId: number | null = null;

    private debouncedLoadList: () => void;

    constructor() {
        makeObservable(this, {
            searchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            unavailabilityListState: observable.ref,
            isUpsertDrawerOpen: observable,
            changeSearchQuery: action,
            changePageSize: action,
            changePage: action,
            openUpsertDrawer: action,
            closeUpsertDrawer: action,
        });
        this.debouncedLoadList = debounce({ callback: () => this.loadUnavailabilityList() });
    }

    get res(): QueryFacilityUnavailabilityRes {
        return this.unavailabilityListState.value!;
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
        this.loadUnavailabilityList();
    }

    changePage(page: number) {
        this.currentPage = page;
        this.loadUnavailabilityList();
    }

    async loadUnavailabilityList() {
        try {
            runInAction(() => {
                this.unavailabilityListState = DataState.loading();
            });
            const req: QueryFacilityUnavailabilityReq = new QueryFacilityUnavailabilityReq({
                page: this.currentPage,
                pageSize: this.pageSize,
                searchQuery: this.searchQuery,
            });
            const res = (await queryFacilityUnavailabilities(req)).getOrThrow();
            runInAction(() => {
                this.unavailabilityListState = DataState.data(res);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.unavailabilityListState = DataState.error(appError);
            });
        }
    }

    onClickEdit(id: number) {
        this.openUpsertDrawer(id);
    }

    onClickDelete(id: number) {
        console.log("Delete facility unavailability clicked for id:", id);
    }

    openUpsertDrawer(id: number | null = null) {
        this.unavailabilityId = id;
        this.isUpsertDrawerOpen = true;
    }

    closeUpsertDrawer() {
        this.isUpsertDrawerOpen = false;
        this.unavailabilityId = null;
    }
}