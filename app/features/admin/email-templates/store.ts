import { makeAutoObservable, runInAction } from "mobx";
import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import type { EmailTemplate } from "@/domain/email/models/model";
import {
  EmailTemplateService,
  EmailUseCases,
  EmailStatuses,
} from "@/domain/email/services/service";
import { DataState } from "@/ui/utils/data-state";
import {
  adminNotificationsEmailTemplatesEditRoute,
  adminNotificationsEmailTemplatesNewRoute,
} from "@/features/shared/routes/admin-routes";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";

export class EmailTemplateStore {
  private service = new EmailTemplateService();
  private navigate: (path: string) => void;

  templatesList: EmailTemplate[] = [];
  useCase: { label: string; value: string } | null = null;
  status: { label: string; value: string } | null = null;
  searchQuery = "";
  currentPage = 1;
  pageSize = 10;

  templateListState = DataState.init<EmailTemplate[]>();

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
          t.subject.toLowerCase().includes(this.searchQuery.toLowerCase())
        );
      }

      runInAction(() => {
        this.templatesList = data;
        this.templateListState = DataState.data(data);
      });
      logger.info("Email templates loaded successfully", { count: data.length });
    } catch (error) {
      const appError = AppError.fromAny(error);
      logger.error("Failed to load email templates", error);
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
    logger.info("Navigating to create new email template");
    this.navigate(adminNotificationsEmailTemplatesNewRoute);
  }

  navigateToEditTemplate(id: number) {
    logger.info(`Navigating to edit email template with id: ${id}`);
    this.navigate(
      replaceRouteParams(adminNotificationsEmailTemplatesEditRoute, { templateId: id.toString() })
    );
  }
}

export { EmailUseCases, EmailStatuses };
