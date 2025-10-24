import { AppError } from "@/core/error/app-error";
import type { EmailTemplate } from "@/domain/email/models/model";
import {
  EmailStatuses,
  EmailTemplateService,
  EmailUseCases,
} from "@/domain/email/services/service";
import { adminNotificationsEmailTemplatesEditRoute, adminNotificationsEmailTemplatesNewRoute } from "@/features/shared/routes/admin-routes";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { makeAutoObservable } from "mobx";

export class EmailTemplateStore {
  private service = new EmailTemplateService();
  private navigate: (path: string) => void; // 👈 store navigation handler

  templatesList: EmailTemplate[] = [];
  useCase: { label: string; value: string } | null = null;
  status: { label: string; value: string } | null = null;
  searchQuery = "";
  currentPage = 1;
  pageSize = 10;

  listState = {
    isInit: false,
    isLoading: false,
    isLoaded: false,
    isError: false,
    error: null as AppError | null,
  };

  constructor(navigate: (path: string) => void) {
    makeAutoObservable(this);
    this.navigate = navigate;
  }

  async loadTemplatesList() {
    try {
      this.listState.isLoading = true;
      this.listState.isError = false;

      const result = await this.service.fetchTemplates();
      if (result.isError()) throw result.getError();

      let data = result.getData() || [];

      if (this.useCase?.value) {
        data = data.filter((t) => t.useCase?.value === this.useCase?.value);
      }

      if (this.status?.value) {
        data = data.filter((t) => t.status?.value === this.status?.value);
      }

      if (this.searchQuery) {
        data = data.filter((t) =>
          t.subject.toLowerCase().includes(this.searchQuery.toLowerCase())
        );
      }

      this.templatesList = data;
      this.listState.isLoaded = true;
    } catch (e) {
      this.listState.isError = true;
      this.listState.error = AppError.fromAny(e);
    } finally {
      this.listState.isLoading = false;
    }
  }

  changeSearchQuery(query: string) {
    this.searchQuery = query;
    this.loadTemplatesList();
  }

  changeUseCase(useCase: { label: string; value: string } | null) {
    this.useCase = useCase;
    this.loadTemplatesList();
  }

  changeStatus(status: { label: string; value: string } | null) {
    this.status = status;
    this.loadTemplatesList();
  }

  changePage(page: number) {
    this.currentPage = page;
  }

  changePageSize(size: number) {
    this.pageSize = size;
  }

  // ✅ Navigation methods
  navigateToCreateTemplate() {
    this.navigate(adminNotificationsEmailTemplatesNewRoute);
  }

  navigateToEditTemplate(id: number) {
    this.navigate(replaceRouteParams(adminNotificationsEmailTemplatesEditRoute, { templateId: id.toString() }));
  }

  previewTemplate(template: EmailTemplate) {
    console.log("Previewing Template:", template);
  }
}

export { EmailStatuses, EmailUseCases };

