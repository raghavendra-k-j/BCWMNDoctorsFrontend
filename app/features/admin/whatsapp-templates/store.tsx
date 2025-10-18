import { makeAutoObservable } from "mobx";
import { AppError } from "@/core/error/app-error";

export interface WhatsappMessageListItem {
  id: number;
  useCase: { label: string; value: string };
  message: string;
  status: { label: string; value: string };
  updatedAt: string;
  updatedBy: string;
}

export const WhatsappUseCases = [
  { label: "Event Reminder", value: "event_reminder" },
  { label: "Donation Thanks", value: "donation_thanks" },
  { label: "Welcome Message", value: "welcome" },
  { label: "Weekly Verse", value: "weekly_verse" },
];

export const WhatsappStatuses = [
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
];

export class WhatsappMessageStore {
  messagesList: WhatsappMessageListItem[] = [];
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

      await new Promise((res) => setTimeout(res, 400));

      const mockMessages: WhatsappMessageListItem[] = [
        {
          id: 1,
          useCase: WhatsappUseCases[0],
          message: "Don't forget our Sunday service tomorrow at 9 AM!",
          status: WhatsappStatuses[0],
          updatedAt: "2025-10-12",
          updatedBy: "Pastor David",
        },
        {
          id: 2,
          useCase: WhatsappUseCases[3],
          message: "Weekly Verse: 'The Lord is my Shepherd.' - Psalm 23:1",
          status: WhatsappStatuses[1],
          updatedAt: "2025-10-15",
          updatedBy: "Admin",
        },
      ];

      let data = mockMessages;
      if (this.useCase) data = data.filter((m) => m.useCase.value === this.useCase?.value);
      if (this.status) data = data.filter((m) => m.status.value === this.status?.value);
      if (this.searchQuery)
        data = data.filter((m) =>
          m.message.toLowerCase().includes(this.searchQuery.toLowerCase())
        );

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
