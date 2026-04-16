import { action, makeObservable, observable } from "mobx";
import dayjs from "dayjs";
import type { ConsultationFormStore } from "./consultation-form-store";

export class ConsultationListStore {
  private store: ConsultationFormStore;

  searchQuery: string = "";
  statusFilters: string[] = [];
  fromDate: string = "";
  toDate: string = "";
  currentPage = 1;
  pageSize = 10;
  selectedItems: Set<number> = new Set();

  constructor(store: ConsultationFormStore) {
    this.store = store;
    makeObservable(this, {
      searchQuery: observable,
      statusFilters: observable,
      fromDate: observable,
      toDate: observable,
      currentPage: observable,
      pageSize: observable,
      selectedItems: observable,
      changeSearchQuery: action,
      setStatusFilters: action,
      setDateFilters: action,
      changePage: action,
      changePageSize: action,
      toggleItemSelection: action,
      selectAllItems: action,
      clearSelection: action
    });
  }

  changeSearchQuery(q: string) { this.searchQuery = q; this.currentPage = 1; }
  setStatusFilters(s: string[]) { this.statusFilters = s; this.currentPage = 1; }
  setDateFilters(f: string, t: string) { this.fromDate = f; this.toDate = t; this.currentPage = 1; }
  changePage(p: number) { this.currentPage = p; }
  changePageSize(s: number) { this.pageSize = s; this.currentPage = 1; }

  toggleItemSelection(id: number) {
    if (this.selectedItems.has(id)) this.selectedItems.delete(id);
    else this.selectedItems.add(id);
  }

  selectAllItems() {
    this.consultations.forEach(c => { if (c.visitId) this.selectedItems.add(c.visitId); });
  }

  clearSelection() { this.selectedItems.clear(); }

  get filteredConsultations() {
    let res = this.store.allConsultations;
    if (this.searchQuery) {
      const l = this.searchQuery.toLowerCase();
      res = res.filter(c => (c.visitCategory?.toLowerCase().includes(l)) || (c.complaints?.toLowerCase().includes(l)) || (String(c.visitId).includes(l)));
    }
    if (this.fromDate || this.toDate) {
      res = res.filter(c => {
        if (!c.visitDate) return false;
        const v = dayjs(c.visitDate);
        if (this.fromDate && v.isBefore(dayjs(this.fromDate), 'day')) return false;
        if (this.toDate && v.isAfter(dayjs(this.toDate), 'day')) return false;
        return true;
      });
    }
    if (this.statusFilters.length) res = res.filter(c => c.visitCategory && this.statusFilters.includes(c.visitCategory));
    return res;
  }

  get consultations() {
    const s = (this.currentPage - 1) * this.pageSize;
    return this.filteredConsultations.slice(s, s + this.pageSize);
  }

  get totalItems() { return this.filteredConsultations.length; }
}
