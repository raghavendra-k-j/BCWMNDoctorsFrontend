import { makeAutoObservable } from "mobx";
import { AppError } from "@/core/error/app-error";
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
    // Provide a safe default no-op navigate so the store can be constructed
    // without a router in tests or other environments.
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

  // ✅ Updated navigation methods using route constants and injected navigation
  navigateToCreateMessage() {
    this.navigate(adminNotificationsWhatsappTemplatesNewRoute);
  }

  navigateToEditMessage(id: number) {
    this.navigate(
      replaceRouteParams(adminNotificationsWhatsappTemplatesEditRoute, {
        templateId: id.toString(),
      })
    );
  }
}

// ✅ Re-export for Header & Filters
export { WhatsappUseCases, WhatsappStatuses };
