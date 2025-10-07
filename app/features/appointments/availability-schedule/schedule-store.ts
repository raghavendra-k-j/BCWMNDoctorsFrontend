// Availability Schedule Store - Business logic for schedule management

import type { CSSProperties, ReactElement } from "react";
import { action, computed, makeObservable, observable } from "mobx";
import type { AppError } from "@/core/error/app-error";
import type { DataState } from "@/ui/utils/data-state";
import type { ScheduleViewData, TimeSlot, Practitioner } from "./models";

export type LayoutConfig = {
  /** Pixels per minute for time slot width calculation */
  pxPerMinute: number;
  /** Minimum and maximum zoom levels */
  minPxPerMinute: number;
  maxPxPerMinute: number;
  /** Time tick interval (e.g., 30 or 60 minutes) */
  tickIntervalMinutes: number;
  /** Minimum slot width for visibility */
  slotMinWidthPx: number;
  /** Practitioner column width */
  practitionerColumnWidthPx: number;
  /** Row height for each practitioner */
  rowHeightPx: number;
  /** Show current time indicator */
  showNowIndicator: boolean;
  /** Pagination page size */
  pageSize: number;
};

export type ScheduleStoreProps = {
  dataState: () => DataState<ScheduleViewData>;
  loadingRenderer: () => ReactElement;
  errorRenderer: (error: AppError) => ReactElement;
  emptyRenderer: () => ReactElement;
  onSlotClicked?: (args: { slot: TimeSlot; practitionerId: number }) => void;
  layout?: Partial<LayoutConfig>;
};

export type TimeTick = {
  minute: number;
  leftPx: number;
  label: string;
};

/**
 * Store for managing availability schedule state, filtering, and pagination
 */
export class ScheduleStore {
  // Required renderers and data source
  readonly dataState: () => DataState<ScheduleViewData>;
  readonly loadingRenderer: () => ReactElement;
  readonly errorRenderer: (error: AppError) => ReactElement;
  readonly emptyRenderer: () => ReactElement;
  readonly onSlotClicked?: (args: { slot: TimeSlot; practitionerId: number }) => void;

  // Layout configuration
  private _layout: LayoutConfig;

  // Filtering and pagination
  searchQuery: string = "";
  currentPage: number = 1;

  constructor(props: ScheduleStoreProps) {
    this.dataState = props.dataState;
    this.loadingRenderer = props.loadingRenderer;
    this.errorRenderer = props.errorRenderer;
    this.emptyRenderer = props.emptyRenderer;
    this.onSlotClicked = props.onSlotClicked;

    const defaults: LayoutConfig = {
      pxPerMinute: 3,
      minPxPerMinute: 2,
      maxPxPerMinute: 8,
      tickIntervalMinutes: 60,
      slotMinWidthPx: 8,
      practitionerColumnWidthPx: 280,
      rowHeightPx: 72,
      showNowIndicator: true,
      pageSize: 10,
    };

    this._layout = { ...defaults, ...(props.layout ?? {}) };
    this._layout.pxPerMinute = this.clamp(
      this._layout.pxPerMinute,
      this._layout.minPxPerMinute,
      this._layout.maxPxPerMinute
    );

    makeObservable(this, {
      searchQuery: observable,
      currentPage: observable,
      setSearchQuery: action,
      setCurrentPage: action,
      resetPagination: action,
      filteredPractitioners: computed,
      paginatedPractitioners: computed,
      totalPages: computed,
      hasNextPage: computed,
      hasPreviousPage: computed,
    });
  }

  // ===== Data Accessors =====

  get data(): ScheduleViewData {
    return this.dataState().value;
  }

  get startMinutes(): number {
    return this.data.startMinutes;
  }

  get endMinutes(): number {
    return this.data.endMinutes;
  }

  get totalMinutes(): number {
    return this.endMinutes - this.startMinutes;
  }

  // ===== Layout Getters =====

  get pxPerMinute(): number {
    return this._layout.pxPerMinute;
  }

  get contentWidthPx(): number {
    return Math.max(0, this.totalMinutes * this.pxPerMinute);
  }

  get practitionerColumnWidthPx(): number {
    return this._layout.practitionerColumnWidthPx;
  }

  get rowHeightPx(): number {
    return this._layout.rowHeightPx;
  }

  get tickIntervalMinutes(): number {
    return this._layout.tickIntervalMinutes;
  }

  get pageSize(): number {
    return this._layout.pageSize;
  }

  // ===== Search and Filtering =====

  setSearchQuery(query: string) {
    this.searchQuery = query;
    this.resetPagination();
  }

  /**
   * Get practitioners filtered by search query
   */
  get filteredPractitioners(): Practitioner[] {
    const query = this.searchQuery.toLowerCase().trim();
    if (!query) {
      return this.data.practitioners;
    }

    return this.data.practitioners.filter(p =>
      p.name.toLowerCase().includes(query) ||
      p.specialty.toLowerCase().includes(query)
    );
  }

  // ===== Pagination =====

  setCurrentPage(page: number) {
    const maxPage = this.totalPages;
    this.currentPage = this.clamp(page, 1, Math.max(1, maxPage));
  }

  resetPagination() {
    this.currentPage = 1;
  }

  nextPage() {
    if (this.hasNextPage) {
      this.setCurrentPage(this.currentPage + 1);
    }
  }

  previousPage() {
    if (this.hasPreviousPage) {
      this.setCurrentPage(this.currentPage - 1);
    }
  }

  /**
   * Get paginated practitioners for current page
   */
  get paginatedPractitioners(): Practitioner[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    return this.filteredPractitioners.slice(startIndex, endIndex);
  }

  get totalPages(): number {
    return Math.ceil(this.filteredPractitioners.length / this.pageSize);
  }

  get hasNextPage(): boolean {
    return this.currentPage < this.totalPages;
  }

  get hasPreviousPage(): boolean {
    return this.currentPage > 1;
  }

  get paginationInfo(): string {
    const start = (this.currentPage - 1) * this.pageSize + 1;
    const end = Math.min(this.currentPage * this.pageSize, this.filteredPractitioners.length);
    const total = this.filteredPractitioners.length;
    return `${start}-${end} of ${total}`;
  }

  // ===== Now Indicator =====

  get nowIndicatorLeftPx(): number {
    if (!this._layout.showNowIndicator) return -1;

    const selected = this.data.selectedDate;
    const now = new Date();
    if (!this.isSameYMD(selected, now)) return -1;

    const nowMin = now.getHours() * 60 + now.getMinutes();
    if (nowMin < this.startMinutes || nowMin > this.endMinutes) return -1;

    return this.minuteToLeftPx(nowMin);
  }

  // ===== Time Calculations =====

  durationToWidthPx(durationMinutes: number): number {
    const w = durationMinutes * this.pxPerMinute;
    return Math.max(this._layout.slotMinWidthPx, Math.round(w));
  }

  minuteToLeftPx(minute: number): number {
    return Math.max(0, Math.round((minute - this.startMinutes) * this.pxPerMinute));
  }

  getSlotRectPx(slot: TimeSlot): { leftPx: number; widthPx: number } {
    const leftPx = this.minuteToLeftPx(slot.startMinutes);
    const widthPx = this.durationToWidthPx(slot.durationMinutes);
    return { leftPx, widthPx };
  }

  getTimeTicks(): TimeTick[] {
    const ticks: TimeTick[] = [];
    const interval = Math.max(5, this.tickIntervalMinutes);
    let m = Math.ceil(this.startMinutes / interval) * interval;
    
    while (m <= this.endMinutes) {
      ticks.push({
        minute: m,
        leftPx: this.minuteToLeftPx(m),
        label: this.formatTime(m),
      });
      m += interval;
    }

    if (ticks.length === 0 || ticks[0].minute !== this.startMinutes) {
      ticks.unshift({
        minute: this.startMinutes,
        leftPx: 0,
        label: this.formatTime(this.startMinutes),
      });
    }

    return ticks;
  }

  // ===== Zoom =====

  setZoom(pxPerMinute: number) {
    this._layout.pxPerMinute = this.clamp(
      pxPerMinute,
      this._layout.minPxPerMinute,
      this._layout.maxPxPerMinute
    );
  }

  zoomIn() {
    this.setZoom(this.pxPerMinute + 0.5);
  }

  zoomOut() {
    this.setZoom(this.pxPerMinute - 0.5);
  }

  // ===== Initial Scroll =====

  getInitialScrollLeftPx(viewportWidthPx?: number): number {
    const now = new Date();
    if (this.isSameYMD(now, this.data.selectedDate)) {
      const nowMin = now.getHours() * 60 + now.getMinutes();
      const left = this.minuteToLeftPx(this.clamp(nowMin, this.startMinutes, this.endMinutes));
      
      if (viewportWidthPx) {
        const centered = left - viewportWidthPx / 2;
        return this.clamp(centered, 0, Math.max(0, this.contentWidthPx - viewportWidthPx));
      }
      return left;
    }
    return 0;
  }

  // ===== Helper Methods =====

  private formatTime(minuteOfDay: number): string {
    const h = Math.floor(minuteOfDay / 60);
    const m = minuteOfDay % 60;
    return `${this.pad2(h)}:${this.pad2(m)}`;
  }

  private pad2(n: number): string {
    return n < 10 ? `0${n}` : `${n}`;
  }

  private clamp(n: number, min: number, max: number): number {
    if (Number.isNaN(n)) return min;
    return Math.max(min, Math.min(max, n));
  }

  private isSameYMD(a: Date, b: Date): boolean {
    return a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate();
  }
}
