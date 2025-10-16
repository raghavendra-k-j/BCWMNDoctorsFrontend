import { makeAutoObservable } from "mobx";
import type { NotificationUseCaseItem, NotificationMediumType } from "./types";
import { DataState } from "@/ui/utils/data-state";

export class NotificationMediumSettingStore {
  state = DataState.init();
  useCases: NotificationUseCaseItem[] = [];

  // Pagination
  currentPage = 1;
  pageSize = 10;

  constructor() {
    makeAutoObservable(this);
  }

  async loadUseCases() {
    this.state = DataState.loading();
    try {
      // Replace with real data fetching logic
      const mockUseCases: NotificationUseCaseItem[] = [
        {
          label: "Order Created",
          email: true,
          sms: false,
          whatsapp: false,
          push: true,
        },
        {
          label: "Payment Failed",
          email: true,
          sms: true,
          whatsapp: false,
          push: false,
        },
        // Add more mock data here for testing pagination if needed
      ];

      this.useCases = mockUseCases;

      this.state = DataState.data(undefined);
    } catch (error) {
      this.state = DataState.error(error as any);
    }
  }

  get paginatedUseCases() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.useCases.slice(start, start + this.pageSize);
  }

  isMediumEnabled(useCaseLabel: string, medium: NotificationMediumType): boolean {
    const uc = this.useCases.find((u) => u.label === useCaseLabel);
    if (!uc) return false;
    switch (medium) {
      case "email":
        return Boolean(uc.email);
      case "sms":
        return Boolean(uc.sms);
      case "whatsapp":
        return Boolean(uc.whatsapp);
      case "push":
        return Boolean(uc.push);
      default:
        return false;
    }
  }

  toggleMedium(useCaseLabel: string, medium: NotificationMediumType, enabled: boolean) {
    const idx = this.useCases.findIndex((u) => u.label === useCaseLabel);
    if (idx === -1) return;
    const uc = { ...this.useCases[idx] };
    switch (medium) {
      case "email":
        uc.email = enabled;
        break;
      case "sms":
        uc.sms = enabled;
        break;
      case "whatsapp":
        uc.whatsapp = enabled;
        break;
      case "push":
        uc.push = enabled;
        break;
    }
    // Replace the item to ensure reactivity
    this.useCases = [...this.useCases.slice(0, idx), uc, ...this.useCases.slice(idx + 1)];
  }

  changePage(page: number) {
    this.currentPage = page;
  }

  changePageSize(size: number) {
    this.pageSize = size;
    this.currentPage = 1; // Reset page when page size changes
  }

  getSelections() {
    // Return a map of label -> enabled mediums
    const map: Record<string, Record<NotificationMediumType, boolean>> = {};
    this.useCases.forEach((uc) => {
      map[uc.label] = {
        email: uc.email,
        sms: uc.sms,
        whatsapp: uc.whatsapp,
        push: uc.push,
      };
    });
    return map;
  }

  addUseCase(item: NotificationUseCaseItem) {
    if (this.useCases.find((u) => u.label === item.label)) return;
    this.useCases = [...this.useCases, item];
  }

  updateUseCase(label: string, changes: Partial<NotificationUseCaseItem>) {
    const idx = this.useCases.findIndex((u) => u.label === label);
    if (idx === -1) return;
    const existing = this.useCases[idx];
    const updated: NotificationUseCaseItem = {
      ...existing,
      ...changes,
      label: existing.label, // ensure label isn't changed here
    };
    this.useCases = [...this.useCases.slice(0, idx), updated, ...this.useCases.slice(idx + 1)];
  }
}
