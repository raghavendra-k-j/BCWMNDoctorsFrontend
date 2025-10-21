import { makeAutoObservable } from "mobx";
import { adminNotificationswhattsappTemplatesRoute, adminNotificationswhattsappTemplatesRoute as adminNotificationsWhatsappTemplatesRoute, adminNotificationswhattsappConfigRoute } from "@/features/shared/routes/admin-routes";
import { adminNotificationswhattsappTemplatesRoute as adminWhatsappTemplatesRoute, adminNotificationswhattsappTemplatesRoute as adminWhatsappTemplatesNewRoute } from "@/features/shared/routes/admin-routes";
import { replaceRouteParams } from "@/features/shared/utils/route-utils";
import { AppError } from "@/core/error/app-error";
import type { WhatsappMessage } from "@/domain/whatsapp/models/whatsapp-message";
import {
  WhatsappMessageService,
  WhatsappUseCases,
  WhatsappStatuses,
} from "@/domain/whatsapp/services/whatsapp-message-service";

export class WhatsappMessageStore {
  private service = new WhatsappMessageService();
  private navigate: (path: string) => void;

  messagesList: WhatsappMessage[] = [];
  useCase: { label: string; value: string } | null = null;
  status: { label: string; value: string } | null = null;
  searchQuery = "";
  currentPage = 1;
  pageSize = 10;

  messageListState = {
    isInit: false,
    isLoading: false,
    isLoaded: false,
    isError: false,
    error: null as AppError | null,
  };

  constructor(navigate?: (path: string) => void) {
    makeAutoObservable(this);
    // store may be created without navigate in tests; provide a noop fallback
    this.navigate = navigate || (() => {});
  }

  async loadMessagesList() {
    try {
      this.messageListState.isLoading = true;
      this.messageListState.isError = false;

      const result = await this.service.fetchMessages();
      if (result.isError()) throw result.getError();

      let data = result.getData() || [];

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

      this.messagesList = data;
      this.messageListState.isLoaded = true;
    } catch (e) {
      this.messageListState.isError = true;
      this.messageListState.error = AppError.fromAny(e);
    } finally {
      this.messageListState.isLoading = false;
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
    // route constant for new templates follows the pattern in admin-routes
    this.navigate("/notification-settings/whatsapp/templates/new");
  }

  navigateToEditMessage(id: number) {
    // use template edit route pattern
    this.navigate(`/notification-settings/whatsapp/templates/${id}`);
  }
}

// ✅ Re-export for Header & Filters
export { WhatsappUseCases, WhatsappStatuses };
