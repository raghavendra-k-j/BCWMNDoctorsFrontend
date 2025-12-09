import { makeAutoObservable, runInAction, reaction } from "mobx";
import { DataState } from "@/ui/utils/data-state";
import type {
  NotificationUseCaseItem,
  NotificationMediumType,
  PaginatedResponse,
} from "@/domain/notification-list/models/notification-medium-model";
import { notificationMediumService } from "@/domain/notification-list/services/notification-medium-service";
import { AppError } from "@/core/error/app-error";

export class NotificationMediumSettingStore {
  state = DataState.init<PaginatedResponse<NotificationUseCaseItem> | null>();
  useCases: NotificationUseCaseItem[] = [];

  currentPage = 1;
  pageSize = 10;
  totalItems = 0;

  // DELETE DIALOG
  isDeleteConfirmationOpen = false;
  deletingNotifCode: string | null = null;

  constructor() {
    makeAutoObservable(this);

    reaction(
      () => [this.currentPage, this.pageSize],
      () => {
        this.loadUseCases();
      }
    );
  }

  /* --------------------
      Delete Dialog Logic
  -------------------- */
  openDeleteConfirmation(notifCode: string) {
    this.deletingNotifCode = notifCode;
    this.isDeleteConfirmationOpen = true;
  }

  closeDeleteConfirmation() {
    this.deletingNotifCode = null;
    this.isDeleteConfirmationOpen = false;
  }

  /* --------------------
         Pagination
  -------------------- */
  changePage(page: number) {
    this.currentPage = page;
  }

  changePageSize(size: number) {
    this.pageSize = size;
  }

  /* --------------------
         API Calls
  -------------------- */
  async loadUseCases() {
    runInAction(() => {
      this.state = DataState.loading();
    });

    try {
      const res = await notificationMediumService.fetchUseCases(
        this.currentPage,
        this.pageSize
      );

      if (res.isError()) {
        runInAction(() => {
          this.state = DataState.error(res.getError() as AppError);
        });
        return;
      }

      const payload = res.getData();

      runInAction(() => {
        this.useCases = payload.data;
        this.totalItems = payload.total;
        this.state = DataState.data(payload);
      });
    } catch (error) {
      runInAction(() => {
        this.state = DataState.error(AppError.fromAny(error));
      });
    }
  }

  get paginatedUseCases() {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.useCases.slice(start, start + this.pageSize);
  }

  isMediumEnabled(useCaseLabel: string, medium: NotificationMediumType): boolean {
    const uc = this.useCases.find((u) => u.label === useCaseLabel);
    return uc ? uc[medium] : false;
  }

  async addUseCase(item: NotificationUseCaseItem) {
    const res = await notificationMediumService.addUseCase(item);
    if (!res.isError()) {
      await this.loadUseCases();
    }
  }

  async updateUseCase(notifCode: string, changes: Partial<NotificationUseCaseItem>) {
    const res = await notificationMediumService.updateUseCase(notifCode, changes);
    if (!res.isError()) {
      await this.loadUseCases();
    }
  }
    async loadUseCaseByCode(notifCode: string): Promise<NotificationUseCaseItem | null> {
    try {
      const res = await notificationMediumService.getUseCaseByCode(notifCode);
      if (res.isError()) return null;
      return res.getData();
    } catch {
      return null;
    }
  }

  async deleteUseCase(notifCode: string) {
    const res = await notificationMediumService.deleteUseCase(notifCode);
    if (!res.isError()) {
      await this.loadUseCases();
      this.closeDeleteConfirmation();
    }
  }
}
