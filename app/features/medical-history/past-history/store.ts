import { makeObservable, observable, action, runInAction } from "mobx";
import { DataState } from "@/ui/utils/data-state";
import { toAppError } from "@/core/error/app-error-factory";
import type { PastHistoryRow } from "@/domain/medical-history/models/past-history";
import { getPastHistory, updatePastHistory } from "@/domain/medical-history/services/past-history-service";

export class PastHistoryStore {
  pastHistoryState: DataState<PastHistoryRow[]> = DataState.init();

  constructor() {
    makeObservable(this, {
      pastHistoryState: observable.ref,
      loadPastHistory: action,
      updateField: action,
      //savePastHistory: action,
    });
  }

  async loadPastHistory() {
    try {
      this.pastHistoryState = DataState.loading();
      const data = await getPastHistory();
      runInAction(() => {
        this.pastHistoryState = DataState.data(data);
      });
    } catch (error) {
      runInAction(() => {
        this.pastHistoryState = DataState.error(toAppError(error));
      });
    }
  }

  updateField(
    index: number,
    field: keyof PastHistoryRow,
    value: PastHistoryRow[keyof PastHistoryRow]
  ) {
    if (!this.pastHistoryState.isLoaded) return;

    const updated = [...this.pastHistoryState.value];
    updated[index] = { ...updated[index], [field]: value };

    this.pastHistoryState = DataState.data(updated);
  }
}
