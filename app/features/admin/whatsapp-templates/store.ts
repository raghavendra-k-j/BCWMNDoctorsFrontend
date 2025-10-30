import { makeAutoObservable, runInAction } from "mobx";
import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import type { WhatsappTemplate } from "@/domain/whatsapp/models/whatsapp-message";
import {
  WhatsappTemplateService,
  WhatsappUseCases,
  WhatsappStatuses,
} from "@/domain/whatsapp/services/whatsapp-message-service";
import {
  adminNotificationsWhatsappTemplatesNewRoute,
  adminNotificationsWhatsappTemplatesEditRoute,
} from "@/features/shared/routes/admin-routes";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { DataState } from "@/ui/utils/data-state";

export class WhatsappTemplateStore {
  private service = new WhatsappTemplateService();
  private navigate: (path: string) => void;

  templatesList: WhatsappTemplate[] = [];
  useCase: { label: string; value: string } | null = null;
  status: { label: string; value: string } | null = null;
  searchQuery = "";
  currentPage = 1;
  pageSize = 10;

  templateListState = DataState.init<WhatsappTemplate[]>();

  constructor(navigate?: (path: string) => void) {
    makeAutoObservable(this);
    this.navigate = navigate || (() => {});
  }

  async loadTemplatesList() {
    runInAction(() => {
      this.templateListState = DataState.loading();
    });

    try {
      const templates = await this.service.fetchTemplates();
      let data = templates;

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

      logger.info("WhatsApp templates loaded successfully", { count: data.length });
    } catch (error) {
      const appError = AppError.fromAny(error);
      logger.error("Failed to load WhatsApp templates", error);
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
    this.navigate(adminNotificationsWhatsappTemplatesNewRoute);
  }

  navigateToEditTemplate(id: string | number) {
    this.navigate(
      replaceRouteParams(adminNotificationsWhatsappTemplatesEditRoute, {
        templateId: id.toString(),
      })
    );
  }
}

export { WhatsappUseCases, WhatsappStatuses };
