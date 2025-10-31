import { makeAutoObservable } from "mobx";
import { DataState } from "@/ui/utils/data-state";
import type {
  NotificationUseCaseItem,
  NotificationMediumType,
  PaginatedResponse,
} from "@/domain/notification-list/models/notification-medium-model";
import { notificationMediumService } from "@/domain/notification-list/services/notification-medium-service";
import { AppError } from "@/core/error/app-error";

/**
 * MobX store for managing Notification Medium Settings
 */
export class NotificationMediumSettingStore {
  state = DataState.init<PaginatedResponse<NotificationUseCaseItem> | null>();
  useCases: NotificationUseCaseItem[] = [];

  currentPage = 1;
  pageSize = 10;
  totalItems = 0;

  constructor() {
    makeAutoObservable(this);
  }

  async loadUseCases() {
    this.state = DataState.loading();
    try {
      const res = await notificationMediumService.fetchUseCases(this.currentPage, this.pageSize);

      if (res.isError()) {
        this.state = DataState.error(res.getError() as AppError);
        return;
      }

      const payload = res.getData();
      this.useCases = payload.data;
      this.totalItems = payload.total;
      this.state = DataState.data(payload);
    } catch (error) {
      this.state = DataState.error(AppError.fromAny(error));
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
        return !!uc.email;
      case "sms":
        return !!uc.sms;
      case "whatsapp":
        return !!uc.whatsapp;
      case "inAppPush":
        return !!uc.inAppPush;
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
      case "inAppPush":
        uc.inAppPush = enabled;
        break;
    }

    this.useCases = [...this.useCases.slice(0, idx), uc, ...this.useCases.slice(idx + 1)];
  }

  async addUseCase(item: NotificationUseCaseItem) {
    try {
      await notificationMediumService.addUseCase(item);
      await this.loadUseCases();
    } catch (error) {
      console.error("Failed to add use case:", error);
    }
  }

  async updateUseCase(label: string, changes: Partial<NotificationUseCaseItem>) {
    try {
      await notificationMediumService.updateUseCase(label, changes);
      await this.loadUseCases();
    } catch (error) {
      console.error("Failed to update use case:", error);
    }
  }

  async deleteUseCase(label: string) {
    try {
      await notificationMediumService.deleteUseCase(label);
      await this.loadUseCases();
    } catch (error) {
      console.error("Failed to delete use case:", error);
    }
  }

  changePage(page: number) {
    this.currentPage = page;
  }

  changePageSize(size: number) {
    this.pageSize = size;
    this.currentPage = 1;
  }

  getSelections() {
    const map: Record<string, Record<NotificationMediumType, boolean>> = {};
    this.useCases.forEach((uc) => {
      map[uc.label] = {
        email: uc.email,
        sms: uc.sms,
        whatsapp: uc.whatsapp,
        inAppPush: uc.inAppPush,
      };
    });
    return map;
  }
}
