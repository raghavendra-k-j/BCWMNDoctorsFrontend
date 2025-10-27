import { makeAutoObservable, runInAction } from "mobx";
import { AppError } from "@/core/error/app-error";
import { logger } from "@/core/utils/logger";
import type { WhatsappMessage } from "@/domain/whatsapp/models/whatsapp-message";
import {
  WhatsappMessageService,
  WhatsappUseCases,
  WhatsappStatuses,
} from "@/domain/whatsapp/services/whatsapp-message-service";
import {
  adminNotificationsWhatsappTemplatesNewRoute,
  adminNotificationsWhatsappTemplatesEditRoute,
} from "@/features/shared/routes/admin-routes";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { DataState } from "@/ui/utils/data-state";

export class WhatsappMessageStore {
  private service = new WhatsappMessageService();
  private navigate: (path: string) => void;

  messagesList: WhatsappMessage[] = [];
  useCase: { label: string; value: string } | null = null;
  status: { label: string; value: string } | null = null;
  searchQuery = "";
  currentPage = 1;
  pageSize = 10;

  messageListState = DataState.init<WhatsappMessage[]>();

  constructor(navigate?: (path: string) => void) {
    makeAutoObservable(this);
    this.navigate = navigate || (() => {});
  }

  async loadMessagesList() {
    runInAction(() => {
      this.messageListState = DataState.loading();
    });

    try {
      const messages = await this.service.fetchMessages();
      let data = messages;

      if (this.useCase?.value) {
        data = data.filter((m) => m.useCase?.value === this.useCase?.value);
      }

      if (this.status?.value) {
        data = data.filter((m) => m.status?.value === this.status?.value);
      }

      if (this.searchQuery) {
        data = data.filter((m) =>
          m.message.toLowerCase().includes(this.searchQuery.toLowerCase())
        );
      }

      runInAction(() => {
        this.messagesList = data;
        this.messageListState = DataState.data(data);
      });

      logger.info("Whatsapp messages loaded successfully", { count: data.length });
    } catch (error) {
      const appError = AppError.fromAny(error);
      logger.error("Failed to load Whatsapp messages", error);
      runInAction(() => {
        this.messageListState = DataState.error(appError);
      });
    }
  }

  changeSearchQuery(query: string) {
    this.searchQuery = query;
    this.loadMessagesList();
  }

  changeUseCase(useCase: { label: string; value: string } | null) {
    this.useCase = useCase;
    this.loadMessagesList();
  }

  changeStatus(status: { label: string; value: string } | null) {
    this.status = status;
    this.loadMessagesList();
  }

  changePage(page: number) {
    this.currentPage = page;
  }

  changePageSize(size: number) {
    this.pageSize = size;
  }

  navigateToCreateMessage() {
    logger.info("Navigating to create new Whatsapp message");
    this.navigate(adminNotificationsWhatsappTemplatesNewRoute);
  }

  navigateToEditMessage(id: number) {
    logger.info(`Navigating to edit Whatsapp message with id: ${id}`);
    this.navigate(
      replaceRouteParams(adminNotificationsWhatsappTemplatesEditRoute, { templateId: id.toString() })
    );
  }
}

export { WhatsappUseCases, WhatsappStatuses };
