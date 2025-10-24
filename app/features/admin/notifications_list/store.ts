// features/admin/notification-medium-settings/store.ts

import { makeAutoObservable } from "mobx";
import { DataState } from "@/ui/utils/data-state";
import type {
  NotificationUseCaseItem,
  NotificationMediumType,
  PaginatedResponse,
} from "@/domain/notification-list/models/notification-medium-model";
import { notificationMediumService } from "@/domain/notification-list/services/notification-medium-service";
import { AppError } from "@/core/error/app-error";
import { ResEither } from "@/core/utils/res-either";

/**
 * MobX store for managing Notification Medium Settings
 */
export class NotificationMediumSettingStore {
  state = DataState.init<PaginatedResponse<NotificationUseCaseItem> | null>();
  useCases: NotificationUseCaseItem[] = [];

  // Pagination
  currentPage = 1;
  pageSize = 10;
  totalItems = 0;

  constructor() {
    makeAutoObservable(this);
  }

  /**
   * Loads paginated list of notification use cases
   */
  async loadUseCases() {
    this.state = DataState.loading();
    try {
      const res = await notificationMediumService.fetchUseCases(
        this.currentPage,
        this.pageSize
      );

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

  /**
   * Returns paginated use cases for display
   */
  get paginatedUseCases() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.useCases.slice(start, start + this.pageSize);
  }

  /**
   * Checks whether a medium is enabled for a given use case
   */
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
      case "push":
        return !!uc.push;
      default:
        return false;
    }
  }

  /**
   * Toggles a single medium for a given use case
   */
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

    // replace the item to ensure MobX reactivity
    this.useCases = [
      ...this.useCases.slice(0, idx),
      uc,
      ...this.useCases.slice(idx + 1),
    ];
  }

  /**
   * Adds a new notification use case
   */
  async addUseCase(item: NotificationUseCaseItem) {
    try {
      await notificationMediumService.addUseCase(item);
      await this.loadUseCases();
    } catch (error) {
      console.error("Failed to add use case:", error);
    }
  }

  /**
   * Updates an existing use case
   */
  async updateUseCase(label: string, changes: Partial<NotificationUseCaseItem>) {
    try {
      await notificationMediumService.updateUseCase(label, changes);
      await this.loadUseCases();
    } catch (error) {
      console.error("Failed to update use case:", error);
    }
  }

  /**
   * Deletes a use case by label
   */
  async deleteUseCase(label: string) {
    try {
      await notificationMediumService.deleteUseCase(label);
      await this.loadUseCases();
    } catch (error) {
      console.error("Failed to delete use case:", error);
    }
  }

  /**
   * Changes the current pagination page
   */
  changePage(page: number) {
    this.currentPage = page;
  }

  /**
   * Changes page size and resets to page 1
   */
  changePageSize(size: number) {
    this.pageSize = size;
    this.currentPage = 1;
  }

  /**
   * Returns a map of label -> medium selections
   */
  getSelections() {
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
}
