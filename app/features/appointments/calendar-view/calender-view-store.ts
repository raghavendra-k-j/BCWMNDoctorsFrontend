// calender-view-store.ts
import type { CSSProperties, ReactElement } from "react";
import type { AppError } from "@/core/error/app-error";
import type { DataState } from "@/ui/utils/data-state";
import type { CalenderViewData, TimeSlotVm } from "./models";

/**
 * UI/layout knobs that the view can read from the store.
 */
export type LayoutConfig = {
  /** Zoom level: pixels for one minute on the timeline */
  pxPerMinute: number;
  /** Lower/upper bounds for zoom */
  minPxPerMinute: number;
  maxPxPerMinute: number;

  /** Major tick interval in minutes for the time scale (e.g., 30 or 60) */
  tickIntervalMinutes: number;

  /** Minimum pixel width to render a slot for visibility (even for 0–1 min durations) */
  slotMinWidthPx: number;

  /** Doctor profile column sizing */
  profileColumn: {
    /** Clamp the column so long names don’t steal all space */
    minWidthPx: number;
    maxWidthPx: number;
  };

  /** Height of each practitioner row (only used by the view for consistent layout) */
  rowHeightPx: number;

  /** If true and the selected date is “today”, expose a “now” line position */
  showNowIndicator: boolean;
};

export type CalenderViewStoreProps = {
  dataState: () => DataState<CalenderViewData>;
  loadingRenderer: () => ReactElement;
  errorRenderer: (error: AppError) => ReactElement;
  emptyRenderer: () => ReactElement;
  /** Optional: fire when a slot is clicked (view decides if/when to call it) */
  onSlotClicked?: (args: {
    slot: TimeSlotVm;
    practitionerId: number;
  }) => void;
  /** Optional: override default layout knobs */
  layout?: Partial<LayoutConfig>;
};

export type TimeTick = {
  /** Minute offset from midnight (e.g., 9:30 AM -> 570) */
  minute: number;
  /** Pixel position from the start of the visible window */
  leftPx: number;
  /** Render label (HH:mm) */
  label: string;
};

/**
 * The single place that knows time math and layout math.
 * The view should focus on markup & styling and simply *consume* these values.
 */
export class CalenderViewStore {
  // ---- required renderers and data source ----
  readonly dataState: () => DataState<CalenderViewData>;
  readonly loadingRenderer: () => ReactElement;
  readonly errorRenderer: (error: AppError) => ReactElement;
  readonly emptyRenderer: () => ReactElement;
  readonly onSlotClicked?: (args: {
    slot: TimeSlotVm;
    practitionerId: number;
  }) => void;

  // ---- layout knobs ----
  private _layout: LayoutConfig;

  constructor(props: CalenderViewStoreProps) {
    this.dataState = props.dataState;
    this.loadingRenderer = props.loadingRenderer;
    this.errorRenderer = props.errorRenderer;
    this.emptyRenderer = props.emptyRenderer;
    this.onSlotClicked = props.onSlotClicked;

    const defaults: LayoutConfig = {
      pxPerMinute: 4, // sensible default zoom
      minPxPerMinute: 2,
      maxPxPerMinute: 10,
      tickIntervalMinutes: 60, // hourly ticks
      slotMinWidthPx: 8,
      profileColumn: {
        minWidthPx: 180,
        maxWidthPx: 260,
      },
      rowHeightPx: 64,
      showNowIndicator: true,
    };

    this._layout = { ...defaults, ...(props.layout ?? {}) };
    // Clamp on init just in case a custom layout was passed
    this._layout.pxPerMinute = this.clamp(
      this._layout.pxPerMinute,
      this._layout.minPxPerMinute,
      this._layout.maxPxPerMinute
    );
  }

  // ===============================
  // Data accessors
  // ===============================

  get data(): CalenderViewData {
    return this.dataState().value;
  }

  get startMinutes(): number {
    return this.data.startMinutes;
  }

  get endMinutes(): number {
    return this.data.endMinutes;
  }

  /** Total minutes represented by the current window */
  get totalMinutes(): number {
    return this.endMinutes - this.startMinutes;
  }

  // ===============================
  // Layout getters
  // ===============================

  /** Current zoom (pixels/minute) */
  get pxPerMinute(): number {
    return this._layout.pxPerMinute;
  }

  /** Width of the scrollable timeline content (in pixels) */
  get contentWidthPx(): number {
    return Math.max(0, this.totalMinutes * this.pxPerMinute);
  }

  /** Min/max for the profile (doctor) column, to be applied by the view */
  get profileColumnMinWidthPx(): number {
    return this._layout.profileColumn.minWidthPx;
  }
  get profileColumnMaxWidthPx(): number {
    return this._layout.profileColumn.maxWidthPx;
  }

  /** Row height for each practitioner (px) */
  get rowHeightPx(): number {
    return this._layout.rowHeightPx;
  }

  /** Time scale major tick (minutes) */
  get tickIntervalMinutes(): number {
    return this._layout.tickIntervalMinutes;
  }

  /** Whether the “now” indicator should be visible (view decides to render a line if this >= 0) */
  get nowIndicatorLeftPx(): number {
    if (!this._layout.showNowIndicator) return -1;

    const selected = this.data.selectedDate;
    const now = new Date();
    if (!this.isSameYMD(selected, now)) return -1;

    const nowMin = now.getHours() * 60 + now.getMinutes();
    if (nowMin < this.startMinutes || nowMin > this.endMinutes) return -1;

    return this.minuteToLeftPx(nowMin);
  }

  // ===============================
  // Zoom / scroll helpers
  // ===============================

  /** Change zoom level; view can call this to implement a +/- control or pinch */
  setZoom(pxPerMinute: number) {
    this._layout.pxPerMinute = this.clamp(
      pxPerMinute,
      this._layout.minPxPerMinute,
      this._layout.maxPxPerMinute
    );
  }

  /**
   * Given a minute-of-day, return the ideal scrollLeft (px) so that time is centered,
   * if a viewport width is supplied. If not supplied, returns the raw left position.
   */
  getScrollLeftForMinute(minute: number, viewportWidthPx?: number): number {
    const left = this.minuteToLeftPx(minute);
    if (!viewportWidthPx) return this.clamp(left, 0, this.contentWidthPx);
    const centered = left - viewportWidthPx / 2;
    return this.clamp(centered, 0, Math.max(0, this.contentWidthPx - viewportWidthPx));
  }

  /**
   * A sensible initial scroll: center the first available slot if present,
   * else center the current time when the selected day is today,
   * else start at the beginning.
   *
   * The view can call this once after mount.
   */
  getInitialScrollLeftPx(viewportWidthPx?: number): number {
    const data = this.data;
    // Try first non-unavailable (AVAILABLE or RESERVED) slot across practitioners
    const candidate = findFirstInteractiveSlot(data);
    if (candidate) {
      const mid = candidate.startMinutes + Math.max(1, candidate.duration) / 2;
      return this.getScrollLeftForMinute(mid, viewportWidthPx);
    }

    // If selected is today, center "now"
    const now = new Date();
    if (this.isSameYMD(now, data.selectedDate)) {
      const nowMin = now.getHours() * 60 + now.getMinutes();
      return this.getScrollLeftForMinute(this.clamp(nowMin, this.startMinutes, this.endMinutes), viewportWidthPx);
    }

    // Otherwise align to start
    return 0;
  }

  // ===============================
  // Slots & ticks
  // ===============================

  /** Pixel width for a duration (in minutes), clamped to slotMinWidthPx */
  durationToWidthPx(durationMinutes: number): number {
    const w = durationMinutes * this.pxPerMinute;
    return Math.max(this._layout.slotMinWidthPx, Math.round(w));
  }

  /** Pixel left offset for a specific minute-of-day */
  minuteToLeftPx(minute: number): number {
    return Math.max(0, Math.round((minute - this.startMinutes) * this.pxPerMinute));
  }

  /**
   * Compute absolute positioning metrics for a slot within a practitioner row.
   * View can absolutely position each slot using these values.
   */
  getSlotRectPx(slot: TimeSlotVm): { leftPx: number; widthPx: number } {
    const leftPx = this.minuteToLeftPx(slot.startMinutes);
    const widthPx = this.durationToWidthPx(slot.duration);
    return { leftPx, widthPx };
    // Note: height and vertical placement are the view’s concern (rowHeightPx).
  }

  /**
   * Percentage width (legacy). Kept for backward compatibility if needed.
   * Prefer pixel-based layout for precise scrolling and sticky columns.
   */
  computeSlotWidthPercent(slot: TimeSlotVm): number {
    if (this.totalMinutes <= 0) return 0;
    return (slot.duration / this.totalMinutes) * 100;
  }

  /** Time scale ticks from the configured start/end and tick interval */
  getTimeTicks(): TimeTick[] {
    const ticks: TimeTick[] = [];
    const interval = Math.max(5, this.tickIntervalMinutes); // safety floor
    // Start from the next aligned tick at or after startMinutes
    let m = Math.ceil(this.startMinutes / interval) * interval;
    while (m <= this.endMinutes) {
      ticks.push({
        minute: m,
        leftPx: this.minuteToLeftPx(m),
        label: formatHHmm(m),
      });
      m += interval;
    }
    // Ensure we include a tick at the very start (useful when start is aligned)
    if (ticks.length === 0 || ticks[0].minute !== this.startMinutes) {
      ticks.unshift({
        minute: this.startMinutes,
        leftPx: 0,
        label: formatHHmm(this.startMinutes),
      });
    }
    return ticks;
  }

  /** Style helpers the view can directly spread */
  getTimelineStripStyle(): CSSProperties {
    return {
      position: "relative",
      width: `${this.contentWidthPx}px`,
      height: `${this.rowHeightPx}px`,
    };
  }

  getSlotStyle(slot: TimeSlotVm): CSSProperties {
    const { leftPx, widthPx } = this.getSlotRectPx(slot);
    return {
      position: "absolute",
      left: `${leftPx}px`,
      width: `${widthPx}px`,
      height: "100%",
    };
  }

  // ===============================
  // Misc helpers
  // ===============================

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

// ---------- local helpers (no external deps) ----------

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

function formatHHmm(minuteOfDay: number): string {
  const h = Math.floor(minuteOfDay / 60);
  const m = minuteOfDay % 60;
  return `${pad2(h)}:${pad2(m)}`;
}

/**
 * Look across all practitioners and pick the first slot that is interactive
 * (i.e., not UNAVAILABLE). View may scroll to this by default.
 */
function findFirstInteractiveSlot(data: CalenderViewData): TimeSlotVm | null {
  for (const p of data.practitioners) {
    for (const s of p.slots) {
      if (s.status.value !== "unavailable") {
        return s;
      }
    }
  }
  return null;
}
