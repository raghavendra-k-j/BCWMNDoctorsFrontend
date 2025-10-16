import { makeAutoObservable } from "mobx";
import type { NotificationUseCaseItem, NotificationMediumType } from "./types";
import { DataLoadState } from "@/core/state/data-load-state";

export class NotificationMediumSettingStore {
  state = new DataLoadState();
  useCases: NotificationUseCaseItem[] = [];
  selectedMediums: Record<string, Set<NotificationMediumType>> = {}; // useCaseId -> Set of enabled mediums

  constructor() {
    makeAutoObservable(this);
  }

  async loadUseCases() {
    this.state.setLoading();
    try {
      // Replace with real data fetching logic
      const mockUseCases: NotificationUseCaseItem[] = [
        {
          id: "order_created",
          label: "Order Created",
          description: "Triggered when a new order is created.",
        },
        {
          id: "payment_failed",
          label: "Payment Failed",
          description: "Triggered when a payment fails.",
        },
      ];

      this.useCases = mockUseCases;

      // Initialize selections
      this.useCases.forEach((uc) => {
        this.selectedMediums[uc.id] = new Set<NotificationMediumType>();
      });

      this.state.setLoaded();
    } catch (error) {
      this.state.setError(error);
    }
  }

  isMediumEnabled(useCaseId: string, medium: NotificationMediumType): boolean {
    return this.selectedMediums[useCaseId]?.has(medium) ?? false;
  }

  toggleMedium(useCaseId: string, medium: NotificationMediumType, enabled: boolean) {
    if (!this.selectedMediums[useCaseId]) {
      this.selectedMediums[useCaseId] = new Set();
    }

    if (enabled) {
      this.selectedMediums[useCaseId].add(medium);
    } else {
      this.selectedMediums[useCaseId].delete(medium);
    }
  }

  getSelections() {
    return this.selectedMediums;
  }
}
