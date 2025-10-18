import { makeAutoObservable } from "mobx";
import { AppError } from "@/core/error/app-error";
import type { WhatsappMessage } from "@/domain/whatsapp/models/whatsapp-message";
import {
  WhatsappMessageService,
  WhatsappUseCases,
  WhatsappStatuses,
} from "@/domain/whatsapp/services/whatsapp-message-service";

export class WhatsappMessageStore {
  private service = new WhatsappMessageService();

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

  constructor() {
    makeAutoObservable(this);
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
    console.log("Navigate to Create WhatsApp Message");
  }

  navigateToEditMessage(id: number) {
    console.log("Navigate to Edit WhatsApp Message:", id);
  }
}

// ✅ Re-export for Header & Filters
export { WhatsappUseCases, WhatsappStatuses };
