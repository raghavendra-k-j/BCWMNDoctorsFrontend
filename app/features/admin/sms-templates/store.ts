import { makeAutoObservable } from "mobx";
import { AppError } from "@/core/error/app-error";
import type { SmsTemplate } from "@/domain/sms/models/sms-template";
import { SmsTemplateService, SmsUseCases, SmsStatuses } from "@/domain/sms/services/sms-template-service";

export class SmsTemplateStore {
  private service = new SmsTemplateService();

  templatesList: SmsTemplate[] = [];
  useCase: { label: string; value: string } | null = null;
  status: { label: string; value: string } | null = null;
  searchQuery = "";
  currentPage = 1;
  pageSize = 10;

  templateListState = {
    isInit: false,
    isLoading: false,
    isLoaded: false,
    isError: false,
    error: null as AppError | null,
  };

  constructor() {
    makeAutoObservable(this);
  }

  async loadTemplatesList() {
    try {
      this.templateListState.isLoading = true;
      this.templateListState.isError = false;

      const result = await this.service.fetchTemplates();
      if (result.isError()) throw result.getError();

      let data = result.getData() || [];

      if (this.useCase?.value) data = data.filter((t) => t.useCase?.value === this.useCase?.value);
      if (this.status?.value) data = data.filter((t) => t.status?.value === this.status?.value);
      if (this.searchQuery)
        data = data.filter((t) => t.message.toLowerCase().includes(this.searchQuery.toLowerCase()));

      this.templatesList = data;
      this.templateListState.isLoaded = true;
    } catch (e) {
      this.templateListState.isError = true;
      this.templateListState.error = AppError.fromAny(e);
    } finally {
      this.templateListState.isLoading = false;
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

  // ✅ Use React Router navigate function
  navigateToCreateTemplate(navigate: (path: string) => void) {
    navigate("/admin/sms-templates-create");
  }

  navigateToEditTemplate(id: number, navigate: (path: string) => void) {
    navigate(`/admin/sms-templates-edit/${id}`);
  }
}

// Re-export for UI
export { SmsUseCases, SmsStatuses };
