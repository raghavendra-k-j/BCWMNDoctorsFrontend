import { makeAutoObservable, runInAction } from "mobx";
import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import type { SmsTemplate } from "@/domain/sms/models/sms-template";
import { SmsTemplateService, SmsUseCases, SmsStatuses } from "@/domain/sms/services/sms-template-service";
import { DataState } from "@/ui/utils/data-state";
import {
  adminNotificationsSmsTemplatesEditRoute,
  adminNotificationSmsTemplatesNewRoute,
} from "@/features/shared/routes/admin-routes";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";

export class SmsTemplateStore {
  private service = new SmsTemplateService();
  private navigate: (path: string) => void;

  templatesList: SmsTemplate[] = [];
  useCase: { label: string; value: string } | null = null;
  status: { label: string; value: string } | null = null;
  searchQuery = "";
  currentPage = 1;
  pageSize = 10;

  templateListState = DataState.init<SmsTemplate[]>();

  constructor(navigate: (path: string) => void) {
    makeAutoObservable(this);
    this.navigate = navigate;
  }

  async loadTemplatesList() {
    runInAction(() => {
      this.templateListState = DataState.loading();
    });

    try {
      const templates = await this.service.fetchTemplates();
      let data = templates;

      // Apply filters
      if (this.useCase?.value) {
        data = data.filter((t) => t.useCase?.value === this.useCase?.value);
      }
      if (this.status?.value) {
        data = data.filter((t) => t.status?.value === this.status?.value);
      }
      if (this.searchQuery) {
        data = data.filter((t) =>
          t.message.toLowerCase().includes(this.searchQuery.toLowerCase())
        );
      }

      runInAction(() => {
        this.templatesList = data;
        this.templateListState = DataState.data(data);
      });
      logger.info("SMS templates loaded successfully", { count: data.length });
    } catch (error) {
      const appError = AppError.fromAny(error);
      logger.error("Failed to load SMS templates", error);
      runInAction(() => {
        this.templateListState = DataState.error(appError);
      });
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

  navigateToCreateTemplate() {
    logger.info("Navigating to create new SMS template");
    this.navigate(adminNotificationSmsTemplatesNewRoute);
  }

  navigateToEditTemplate(id: number) {
    logger.info(`Navigating to edit SMS template with id: ${id}`);
    this.navigate(
      replaceRouteParams(adminNotificationsSmsTemplatesEditRoute, { templateId: id.toString() })
    );
  }
}

export { SmsUseCases, SmsStatuses };
