import { AppError } from "@/core/error/app-error";
import { EmailTemplateStatus } from "@/domain/common/models/email-template-status";
import { EmailTemplateUseCase } from "@/domain/common/models/email-template-use-case";
import { QueryEmailTemplatesReq, QueryEmailTemplatesRes } from "@/domain/common/models/query-email-templates-models";
import { queryEmailTemplates } from "@/domain/common/services/email-templates-service";
import { DataState } from "@/ui/utils/data-state";
import { debounce } from "@/features/shared/utils/debounce";
import { action, makeObservable, observable, runInAction } from "mobx";
import type { NavigateFunction } from "react-router";

type AdminEmailTemplatesSettingStoreProps = {
    navigate: NavigateFunction;
}

export class AdminEmailTemplatesSettingStore {
    navigate: NavigateFunction;
    useCase: EmailTemplateUseCase | null = null;
    status: EmailTemplateStatus | null = null;
    searchQuery: string = '';
    currentPage: number = 1;
    pageSize: number = 10;
    templateListState: DataState<QueryEmailTemplatesRes> = DataState.init();

    private debouncedLoadTemplates: () => void;

    constructor({ navigate }: AdminEmailTemplatesSettingStoreProps) {
        this.navigate = navigate;
        makeObservable(this, {
            useCase: observable.ref,
            status: observable.ref,
            searchQuery: observable,
            currentPage: observable,
            pageSize: observable,
            templateListState: observable.ref,
            changeUseCase: action,
            changeStatus: action,
            changeSearchQuery: action,
            changePageSize: action,
            changePage: action,
        });
        this.debouncedLoadTemplates = debounce({ callback: () => this.loadTemplatesList() });
    }

    get templatesQueryRes(): QueryEmailTemplatesRes {
        return this.templateListState.value!;
    }

    get templatesList() {
        return this.templateListState.value.items;
    }

    changeUseCase(useCase: EmailTemplateUseCase | null) {
        this.useCase = useCase;
        this.currentPage = 1;
        this.loadTemplatesList();
    }

    changeStatus(status: EmailTemplateStatus | null) {
        this.status = status;
        this.currentPage = 1;
        this.loadTemplatesList();
    }

    changeSearchQuery(query: string) {
        this.searchQuery = query;
        this.currentPage = 1;
        this.debouncedLoadTemplates();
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
                this.templateListState = DataState.loading();
            });
            const req = new QueryEmailTemplatesReq({
                page: this.currentPage,
                pageSize: this.pageSize,
                searchQuery: this.searchQuery,
                useCase: this.useCase,
                status: this.status,
            });
            const res = (await queryEmailTemplates(req)).getOrThrow();
            runInAction(() => {
                this.templateListState = DataState.data(res);
            });
        }
        catch (error) {
            const appError = AppError.fromAny(error);
            runInAction(() => {
                this.templateListState = DataState.error(appError);
            });
        }
    }

    navigateToCreateTemplate(): void {
        this.navigate("/admin/new-template");
    }

    navigateToEditTemplate(id: number): void {
        this.navigate(`/admin/email-template/${id}/edit`);
    }
}