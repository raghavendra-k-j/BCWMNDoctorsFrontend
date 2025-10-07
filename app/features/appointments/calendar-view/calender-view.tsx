// calendar-view.tsx - Professional redesign with proper engineering practices
import { useRef, useEffect, useState, type ReactElement } from "react";
import { Observer } from "mobx-react-lite";
import clsx from "clsx";

import type { AppError } from "@/core/error/app-error";
import type { DataState } from "@/ui/utils/data-state";
import { Avatar } from "@/ui/components/avatar";

import {
  CalenderViewContext as CalendarViewContext,
  useCalenderViewStore as useCalendarViewStore,
} from "./calender-view-context";
import { CalenderViewStore as CalendarViewStore } from "./calender-view-store";

import {
  SlotStatus,
  type CalenderViewData as CalendarViewData,
  type PractitionerVm as Doctor,
  type TimeSlotVm as TimeSlot,
} from "./models";

export type OnSlotClicked = (args: { slot: TimeSlot; practitioner: Doctor }) => void;

export type CalendarViewProps = {
  dataState: () => DataState<CalendarViewData>;
  loadingRenderer: () => ReactElement;
  errorRenderer: (error: AppError) => ReactElement;
  emptyRenderer: () => ReactElement;
  onSlotClicked?: OnSlotClicked;
};

export function CalendarView(props: CalendarViewProps) {
  const storeRef = useRef<CalendarViewStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = new CalendarViewStore({
      dataState: props.dataState,
      loadingRenderer: props.loadingRenderer,
      errorRenderer: props.errorRenderer,
      emptyRenderer: props.emptyRenderer,
      onSlotClicked: (args) => {
        const data = props.dataState().value;
        const practitioner = data.practitioners.find(p => p.id === args.practitionerId) as Doctor;
        props.onSlotClicked?.({ slot: args.slot, practitioner });
      },
    });
  }

  return (
    <CalendarViewContext.Provider value={storeRef.current}>
      <CalendarViewInner />
    </CalendarViewContext.Provider>
  );
}

function CalendarViewInner() {
  const store = useCalendarViewStore();
  return (
    <Observer>
      {() => {
        const state = store.dataState();
        if (state.isPending) return store.loadingRenderer();
        if (state.isError) return store.errorRenderer(state.error);
        if (state.isLoaded) {
          const data = state.value;
          if (data.practitioners.length === 0) return store.emptyRenderer();
          return <LoadedView />;
        }
        return null;
      }}
    </Observer>
  );
}

function LoadedView() {
  const store = useCalendarViewStore();
  const data = store.dataState().value;

  const timeColumnScrollRef = useRef<HTMLDivElement | null>(null);
  const contentScrollRef = useRef<HTMLDivElement | null>(null);
  const headerScrollRef = useRef<HTMLDivElement | null>(null);
  
  const TIME_COLUMN_WIDTH = 80; // Fixed width for time column
  const HEADER_HEIGHT = 60;
  const ROW_HEIGHT = store.rowHeightPx;
  const END_GUTTER_PX = 60;
  const PRACTITIONER_COL_WIDTH = 220;

  // Sync horizontal scroll between header and content
  useEffect(() => {
    const contentEl = contentScrollRef.current;
    const headerEl = headerScrollRef.current;
    
    if (!contentEl || !headerEl) return;

    const handleContentScroll = () => {
      headerEl.scrollLeft = contentEl.scrollLeft;
    };

    contentEl.addEventListener('scroll', handleContentScroll, { passive: true });
    
    return () => {
      contentEl.removeEventListener('scroll', handleContentScroll);
    };
  }, []);

  // Sync vertical scroll between time column and content
  useEffect(() => {
    const contentEl = contentScrollRef.current;
    const timeEl = timeColumnScrollRef.current;
    
    if (!contentEl || !timeEl) return;

    const handleContentScroll = () => {
      timeEl.scrollTop = contentEl.scrollTop;
    };

    contentEl.addEventListener('scroll', handleContentScroll, { passive: true });
    
    return () => {
      contentEl.removeEventListener('scroll', handleContentScroll);
    };
  }, []);

  // Initial scroll position
  useEffect(() => {
    const el = contentScrollRef.current;
    if (!el) return;
    const viewport = el.clientWidth || undefined;
    el.scrollLeft = store.getInitialScrollLeftPx(viewport);
  }, [data.selectedDate, store]);

  const timelineWidthPx = store.contentWidthPx + END_GUTTER_PX;
  const ticks = store.getTimeTicks();

  return (
    <div className="w-full h-full p-6 bg-gray-50">
      <div className="w-full h-full bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden flex flex-col">
        
        {/* HEADER SECTION */}
        <div className="flex shrink-0 border-b-2 border-gray-200 bg-gradient-to-b from-white to-gray-50">
          {/* Top-left corner - Time label */}
          <div 
            className="shrink-0 flex items-center justify-center border-r-2 border-gray-200 bg-white"
            style={{ width: `${TIME_COLUMN_WIDTH}px`, height: `${HEADER_HEIGHT}px` }}
          >
            <div className="flex items-center gap-1.5 text-gray-600">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-xs font-semibold uppercase tracking-wider">Time</span>
            </div>
          </div>

          {/* Practitioners header - horizontally scrollable */}
          <div 
            className="flex-1 overflow-x-auto overflow-y-hidden scrollbar-hide" 
            ref={headerScrollRef}
          >
            <div className="flex" style={{ minWidth: 'max-content' }}>
              {data.practitioners.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-3 px-4 border-r border-gray-200 last:border-r-0 bg-white"
                  style={{ width: `${PRACTITIONER_COL_WIDTH}px`, height: `${HEADER_HEIGHT}px` }}
                >
                  <Avatar id={p.name} name={p.name} sizeClass="h-10 w-10" />
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-sm text-gray-900 truncate" title={p.name}>
                      {p.name}
                    </div>
                    <div className="text-xs text-gray-500 truncate">Dentist</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CONTENT SECTION */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left: Time column (vertically scrollable, scrollbar hidden) */}
          <div 
            className="shrink-0 overflow-y-auto overflow-x-hidden scrollbar-hide border-r-2 border-gray-200 bg-gray-50"
            style={{ width: `${TIME_COLUMN_WIDTH}px` }}
            ref={timeColumnScrollRef}
          >
            <div style={{ height: `${ROW_HEIGHT * data.practitioners.length}px` }}>
              {ticks.map((tick, index) => (
                <div
                  key={`time-${tick.minute}`}
                  className="relative"
                  style={{ 
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: `${ROW_HEIGHT * data.practitioners.length}px`
                  }}
                >
                  <div
                    className="absolute flex items-center justify-center px-2"
                    style={{ 
                      top: `${(tick.minute - store.startMinutes) / (store.endMinutes - store.startMinutes) * (ROW_HEIGHT * data.practitioners.length)}px`,
                      transform: 'translateY(-50%)',
                      left: 0,
                      right: 0
                    }}
                  >
                    <span className="text-xs font-semibold text-gray-700 bg-gray-50 px-2 py-1 rounded">
                      {tick.label}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Content area (scrollable) */}
          <div 
            className="flex-1 overflow-auto"
            ref={contentScrollRef}
          >
            <div style={{ minWidth: 'max-content' }}>
              {data.practitioners.map((p, index) => (
                <PractitionerRow
                  key={p.id}
                  practitioner={p}
                  practitionerWidth={PRACTITIONER_COL_WIDTH}
                  rowHeight={ROW_HEIGHT}
                  timelineWidth={timelineWidthPx}
                  isLastRow={index === data.practitioners.length - 1}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Practitioner Row Component - Contains all slots for one practitioner
function PractitionerRow({
  practitioner,
  practitionerWidth,
  rowHeight,
  timelineWidth,
  isLastRow,
}: {
  practitioner: Doctor;
  practitionerWidth: number;
  rowHeight: number;
  timelineWidth: number;
  isLastRow: boolean;
}) {
  const store = useCalendarViewStore();

  return (
    <div 
      className={clsx(
        "relative flex",
        !isLastRow && "border-b border-gray-200"
      )}
      style={{ 
        width: `${practitionerWidth}px`,
        height: `${rowHeight}px`,
        minWidth: `${timelineWidth}px`
      }}
    >
      {/* Background grid lines */}
      {store.getTimeTicks().map((tick) => (
        <div
          key={`grid-${practitioner.id}-${tick.minute}`}
          className="absolute top-0 bottom-0 w-px bg-gray-100"
          style={{ left: `${tick.leftPx}px` }}
          aria-hidden
        />
      ))}

      {/* Now indicator */}
      {store.nowIndicatorLeftPx >= 0 && (
        <>
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-red-500 pointer-events-none z-30 shadow-sm"
            style={{ left: `${store.nowIndicatorLeftPx}px` }}
            aria-label="Current time"
          />
          <div
            className="absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-red-500 pointer-events-none z-30 shadow-md border-2 border-white"
            style={{ left: `${store.nowIndicatorLeftPx - 5}px` }}
            aria-hidden
          />
        </>
      )}

      {/* Time slots */}
      <div className="relative w-full h-full">
        {practitioner.slots.map((slot) => (
          <TimeSlotBlock
            key={`${practitioner.id}-${slot.startMinutes}-${slot.endMinutes}`}
            practitionerId={practitioner.id}
            slot={slot}
          />
        ))}
      </div>
    </div>
  );
}

// Time Slot Block Component - Individual slot with hover states
function TimeSlotBlock({ 
  practitionerId, 
  slot 
}: { 
  practitionerId: number; 
  slot: TimeSlot;
}) {
  const store = useCalendarViewStore();
  const { leftPx, widthPx } = store.getSlotRectPx(slot);
  const [isHovered, setIsHovered] = useState(false);

  const onClick = () => {
    if (slot.status.value !== SlotStatus.UNAVAILABLE.value) {
      store.onSlotClicked?.({ slot, practitionerId });
    }
  };

  const isAvailable = slot.status.value === SlotStatus.AVAILABLE.value;
  const isReserved = slot.status.value === SlotStatus.RESERVED.value;
  const isUnavailable = slot.status.value === SlotStatus.UNAVAILABLE.value;

  const showText = widthPx > 60;
  const showIcon = widthPx > 30 && widthPx <= 60;

  return (
    <div
      className={clsx(
        "absolute top-0 bottom-0 group transition-all duration-200",
        // Base styles
        "border-r border-gray-200 last:border-r-0",
        // Cursor styles
        isAvailable && "cursor-pointer",
        isReserved && "cursor-pointer", 
        isUnavailable && "cursor-not-allowed"
      )}
      style={{ left: `${leftPx}px`, width: `${widthPx}px` }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
      role={isAvailable || isReserved ? "button" : undefined}
      tabIndex={isAvailable ? 0 : undefined}
      aria-label={
        isAvailable 
          ? "Available slot" 
          : isReserved 
          ? `Reserved for ${slot.reservationInfo?.patientName}`
          : `Unavailable: ${slot.unavailabilityInfo?.reason}`
      }
    >
      {/* Slot Content */}
      <div className="relative h-full">
        {/* Background and border */}
        <div
          className={clsx(
            "absolute inset-0 m-0.5 rounded-lg transition-all duration-200",
            // Available slot
            isAvailable && [
              "bg-white border-2 border-gray-200",
              isHovered && "border-green-400 bg-green-50/30 shadow-md scale-[1.02]"
            ],
            // Reserved slot
            isReserved && [
              "bg-blue-50 border-2 border-blue-200",
              isHovered && "border-blue-400 bg-blue-100 shadow-lg scale-[1.02]"
            ],
            // Unavailable slot
            isUnavailable && [
              "bg-amber-50 border-2 border-amber-200",
              isHovered && "border-amber-300 bg-amber-100"
            ]
          )}
        />

        {/* Content layer */}
        <div className="relative h-full flex items-center justify-center px-1.5 py-1">
          {/* Available - Show subtle plus icon on hover */}
          {isAvailable && (
            <>
              {showIcon && isHovered && (
                <svg className="w-4 h-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                </svg>
              )}
              {showText && isHovered && (
                <span className="text-xs font-semibold text-green-700">
                  Available
                </span>
              )}
            </>
          )}

          {/* Reserved - Show patient info */}
          {isReserved && (
            <>
              {showIcon && !showText && (
                <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                </svg>
              )}
              {showText && slot.reservationInfo && (
                <div className="w-full text-center">
                  <div className="text-xs font-semibold text-blue-900 truncate">
                    {slot.reservationInfo.patientName}
                  </div>
                  {isHovered && widthPx > 100 && (
                    <div className="text-[10px] text-blue-600 truncate mt-0.5">
                      Click to view
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {/* Unavailable - Show reason */}
          {isUnavailable && (
            <>
              {showIcon && !showText && (
                <svg className="w-3.5 h-3.5 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
              {showText && slot.unavailabilityInfo && (
                <div className="w-full text-center px-1">
                  <div className="text-xs font-medium text-amber-800 truncate">
                    {slot.unavailabilityInfo.reason}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Hover overlay effect */}
        {isHovered && (isAvailable || isReserved) && (
          <div className="absolute inset-0 m-0.5 rounded-lg pointer-events-none">
            <div className={clsx(
              "absolute inset-0 rounded-lg",
              isAvailable && "bg-gradient-to-br from-green-100/20 to-transparent",
              isReserved && "bg-gradient-to-br from-blue-100/30 to-transparent"
            )} />
          </div>
        )}
      </div>
    </div>
  );
}
