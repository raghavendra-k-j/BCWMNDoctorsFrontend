import { DataState } from "@/ui/utils/data-state";
import { debounce } from "@/features/shared/utils/debounce";
import { action, makeObservable, observable, runInAction } from "mobx";
import type { NavigateFunction } from "react-router";
import type { EmailTemplateListItem } from "@/domain/common/models/email-template-list-item";
import { EmailTemplateUseCase } from "@/domain/common/models/email-template-use-case";
import { EmailTemplateStatus } from "@/domain/common/models/email-template-status";

type AdminEmailTemplateNewStoreProps = {
    navigate: NavigateFunction;
}

type QueryEmailTemplatesResLite = {
    items: EmailTemplateListItem[];
    pageInfo: {
        totalItems: number;
        page: number;
        pageSize: number;
    }
}

export class AdminEmailTemplateNewStore {
    navigate: NavigateFunction;
    useCase: EmailTemplateUseCase | null = null;
    status: EmailTemplateStatus | null = null;
    searchQuery: string = '';
    currentPage: number = 1;
    pageSize: number = 10;
    templateListState: DataState<QueryEmailTemplatesResLite> = DataState.init();

    private debouncedLoadTemplates: () => void;

    private readonly _mockTemplates: EmailTemplateListItem[];

    constructor({ navigate }: AdminEmailTemplateNewStoreProps) {
        this.navigate = navigate;
        this._mockTemplates = generateMockTemplates(37);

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

    get templatesQueryRes(): QueryEmailTemplatesResLite {
        return this.templateListState.value!;
    }

    get templatesList() {
        return this.templateListState.value ? this.templateListState.value.items : [];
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
        runInAction(() => {
            this.templateListState = DataState.loading();
        });

        // simulate filtering + pagination over mock data
        try {
            const filtered = this._mockTemplates.filter((t) => {
                if (this.useCase && t.useCase.value !== this.useCase.value) return false;
                if (this.status && t.status.value !== this.status.value) return false;
                if (this.searchQuery) {
                    const q = this.searchQuery.toLowerCase();
                    return (
                        String(t.id).includes(q) ||
                        (t.subject && t.subject.toLowerCase().includes(q)) ||
                        (t.useCase && t.useCase.label.toLowerCase().includes(q))
                    );
                }
                return true;
            });

            const totalItems = filtered.length;
            const start = (this.currentPage - 1) * this.pageSize;
            const end = start + this.pageSize;
            const pageItems = filtered.slice(start, end);

            const res: QueryEmailTemplatesResLite = {
                items: pageItems,
                pageInfo: { totalItems, page: this.currentPage, pageSize: this.pageSize }
            };

            runInAction(() => {
                this.templateListState = DataState.data(res);
            });
        }
        catch (err) {
            runInAction(() => {
                this.templateListState = DataState.error(err as any);
            });
        }
    }

    // navigation methods are intentionally no-ops for the "new" flow
    navigateToCreateTemplate(): void {
         this.navigate("/admin/new-template");
    }

    navigateToEditTemplate(id: number): void {
        // no-op
    }
}

function generateMockTemplates(count: number): EmailTemplateListItem[] {
    const templates: EmailTemplateListItem[] = [];
    const useCases = EmailTemplateUseCase.list;
    const statuses = EmailTemplateStatus.list;

    for (let i = 1; i <= count; i++) {
        const useCase = useCases[i % useCases.length];
        const status = statuses[i % statuses.length];
        templates.push({
            id: i,
            subject: `Mock template ${i} - ${useCase.label}`,
            body: `This is the body of mock template ${i}`,
            useCase,
            status,
            createdAt: new Date(Date.now() - i * 1000 * 60 * 60),
            createdBy: `system${i % 3}`,
            updatedAt: new Date(Date.now() - i * 1000 * 60 * 30),
            updatedBy: `user${i % 5}`,
        } as EmailTemplateListItem);
    }

    return templates;
}
