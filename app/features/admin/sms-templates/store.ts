import { makeAutoObservable } from "mobx";
import { AppError } from "@/core/error/app-error";

export interface SmsTemplateListItem {
  id: number;
  useCase: { label: string; value: string };
  message: string;
  status: { label: string; value: string };
  updatedAt: string;
  updatedBy: string;
}

// Mock Data Lists (instead of EmailTemplateUseCase / Status)
export const SmsUseCases = [
  { label: "User Registration", value: "user_registration" },
  { label: "Password Reset", value: "password_reset" },
  { label: "Event Reminder", value: "event_reminder" },
  { label: "Donation Acknowledgment", value: "donation_ack" },
];

export const SmsStatuses = [
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
];

export class SmsTemplateStore {
  templatesList: SmsTemplateListItem[] = [];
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

      // Simulated async fetch
      await new Promise((res) => setTimeout(res, 400));

      const mockTemplates: SmsTemplateListItem[] = [
        {
          id: 1,
          useCase: SmsUseCases[0],
          message: "Welcome to our service!",
          status: SmsStatuses[0],
          updatedAt: "2025-10-10",
          updatedBy: "Admin",
        },
        {
          id: 2,
          useCase: SmsUseCases[2],
          message: "Your Bible class starts at 10 AM tomorrow.",
          status: SmsStatuses[1],
          updatedAt: "2025-10-14",
          updatedBy: "John Doe",
        },
      ];

      // Apply filters/search locally
      let data = mockTemplates;
      if (this.useCase) data = data.filter((t) => t.useCase.value === this.useCase?.value);
      if (this.status) data = data.filter((t) => t.status.value === this.status?.value);
      if (this.searchQuery)
        data = data.filter((t) =>
          t.message.toLowerCase().includes(this.searchQuery.toLowerCase())
        );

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

  navigateToCreateTemplate() {
    console.log("Navigate to Create SMS Template");
  }

  navigateToEditTemplate(id: number) {
    console.log("Navigate to Edit SMS Template:", id);
  }
}
