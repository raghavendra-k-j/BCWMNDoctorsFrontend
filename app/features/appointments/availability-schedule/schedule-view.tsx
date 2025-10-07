// Availability Schedule View - Professional medical scheduling interface
// Layout: Practitioners in left column (vertical), Time slots horizontally

import { useRef, useEffect, useState, type ReactElement } from "react";
import { Observer } from "mobx-react-lite";
import clsx from "clsx";

import type { AppError } from "@/core/error/app-error";
import type { DataState } from "@/ui/utils/data-state";
import { Avatar } from "@/ui/components/avatar";

import { ScheduleContext, useScheduleStore } from "./schedule-context";
import { ScheduleStore } from "./schedule-store";
import {
  SlotStatus,
  type ScheduleViewData,
  type Practitioner,
  type TimeSlot,
} from "./models";

export type OnSlotClicked = (args: { slot: TimeSlot; practitioner: Practitioner }) => void;

export type ScheduleViewProps = {
  dataState: () => DataState<ScheduleViewData>;
  loadingRenderer: () => ReactElement;
  errorRenderer: (error: AppError) => ReactElement;
  emptyRenderer: () => ReactElement;
  onSlotClicked?: OnSlotClicked;
};

export function ScheduleView(props: ScheduleViewProps) {
  const storeRef = useRef<ScheduleStore | null>(null);
  
  if (!storeRef.current) {
    storeRef.current = new ScheduleStore({
      dataState: props.dataState,
      loadingRenderer: props.loadingRenderer,
      errorRenderer: props.errorRenderer,
      emptyRenderer: props.emptyRenderer,
      onSlotClicked: (args) => {
        const data = props.dataState().value;
        const practitioner = data.practitioners.find(p => p.id === args.practitionerId);
        if (practitioner) {
          props.onSlotClicked?.({ slot: args.slot, practitioner });
        }
      },
    });
  }

  return (
    <ScheduleContext.Provider value={storeRef.current}>
      <ScheduleViewInner />
    </ScheduleContext.Provider>
  );
}

function ScheduleViewInner() {
  const store = useScheduleStore();
  
  return (
    <Observer>
      {() => {
        const state = store.dataState();
        
        if (state.isPending) return store.loadingRenderer();
        if (state.isError) return store.errorRenderer(state.error);
        if (state.isLoaded) {
          const data = state.value;
          if (data.practitioners.length === 0) return store.emptyRenderer();
          return <LoadedScheduleView />;
        }
        return null;
      }}
    </Observer>
  );
}

function LoadedScheduleView() {
  const store = useScheduleStore();
  const data = store.dataState().value;

  const timelineScrollRef = useRef<HTMLDivElement | null>(null);
  const headerScrollRef = useRef<HTMLDivElement | null>(null);

  const HEADER_HEIGHT = 64;
  const PRACTITIONER_COL_WIDTH = store.practitionerColumnWidthPx;
  const ROW_HEIGHT = store.rowHeightPx;
  const END_GUTTER = 60;

  // Sync horizontal scroll between header and content
  useEffect(() => {
    const contentEl = timelineScrollRef.current;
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

  // Initial scroll position
  useEffect(() => {
    const el = timelineScrollRef.current;
    if (!el) return;
    const viewport = el.clientWidth || undefined;
    el.scrollLeft = store.getInitialScrollLeftPx(viewport);
  }, [data.selectedDate, store]);

  const timelineWidthPx = store.contentWidthPx + END_GUTTER;
  const ticks = store.getTimeTicks();

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Search and Controls Bar */}
      <SearchAndControls />

      {/* Main Schedule Container */}
      <div className="flex-1 flex flex-col overflow-hidden bg-white rounded-xl shadow-lg border border-gray-200 m-6 mt-4">
        
        {/* HEADER ROW */}
        <div className="flex shrink-0 border-b-2 border-gray-200 bg-gradient-to-b from-white to-gray-50">
          {/* Left: Practitioner Column Header */}
          <div 
            className="shrink-0 border-r-2 border-gray-200 flex items-center px-6 bg-white"
            style={{ width: `${PRACTITIONER_COL_WIDTH}px`, height: `${HEADER_HEIGHT}px` }}
          >
            <div className="flex items-center gap-2 text-gray-700">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span className="text-sm font-semibold uppercase tracking-wide">Practitioners</span>
              <span className="ml-2 text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                {store.paginatedPractitioners.length}
              </span>
            </div>
          </div>

          {/* Right: Time Header (scrollable) */}
          <div 
            className="flex-1 overflow-x-auto overflow-y-hidden scrollbar-hide"
            ref={headerScrollRef}
          >
            <div className="relative bg-gradient-to-b from-gray-50 to-white" style={{ width: `${timelineWidthPx}px`, height: `${HEADER_HEIGHT}px` }}>
              {/* Time labels */}
              {ticks.map((tick) => (
                <div
                  key={`label-${tick.minute}`}
                  className="absolute bottom-4 flex flex-col items-center"
                  style={{ left: `${tick.leftPx}px`, transform: "translateX(-50%)" }}
                >
                  <span className="text-sm font-semibold text-gray-800">{tick.label}</span>
                  <div className="w-px h-3 bg-gray-300 mt-1" />
                </div>
              ))}

              {/* Grid lines */}
              {ticks.map((tick) => (
                <div
                  key={`line-${tick.minute}`}
                  className="absolute top-0 bottom-0 w-px bg-gray-200"
                  style={{ left: `${tick.leftPx}px` }}
                  aria-hidden
                />
              ))}
            </div>
          </div>
        </div>

        {/* CONTENT AREA */}
        <Observer>
          {() => {
            const practitioners = store.paginatedPractitioners;
            
            if (practitioners.length === 0) {
              return (
                <div className="flex-1 flex items-center justify-center p-12">
                  <div className="text-center">
                    <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <p className="text-gray-600 font-medium">No practitioners found</p>
                    <p className="text-sm text-gray-500 mt-1">Try adjusting your search</p>
                  </div>
                </div>
              );
            }

            return (
              <div className="flex-1 flex overflow-hidden">
                {/* Left: Practitioner List (fixed column) */}
                <div 
                  className="shrink-0 border-r-2 border-gray-200 overflow-y-auto bg-gray-50"
                  style={{ width: `${PRACTITIONER_COL_WIDTH}px` }}
                >
                  {practitioners.map((p) => (
                    <PractitionerCard 
                      key={p.id} 
                      practitioner={p} 
                      height={ROW_HEIGHT} 
                    />
                  ))}
                </div>

                {/* Right: Schedule Grid (scrollable) */}
                <div 
                  className="flex-1 overflow-auto"
                  ref={timelineScrollRef}
                >
                  <div style={{ minWidth: `${timelineWidthPx}px` }}>
                    {practitioners.map((p) => (
                      <PractitionerScheduleRow
                        key={p.id}
                        practitioner={p}
                        rowHeight={ROW_HEIGHT}
                        timelineWidth={timelineWidthPx}
                      />
                    ))}
                  </div>
                </div>
              </div>
            );
          }}
        </Observer>
      </div>

      {/* Pagination Controls */}
      <PaginationControls />
    </div>
  );
}

// Search and filter controls
function SearchAndControls() {
  const store = useScheduleStore();
  const [localSearch, setLocalSearch] = useState("");

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setLocalSearch(value);
    store.setSearchQuery(value);
  };

  const clearSearch = () => {
    setLocalSearch("");
    store.setSearchQuery("");
  };

  return (
    <Observer>
      {() => (
        <div className="px-6 pt-6 pb-2">
          <div className="flex items-center gap-4">
            {/* Search Input */}
            <div className="flex-1 max-w-md relative">
              <div className="relative">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  placeholder="Search practitioners by name or specialty..."
                  value={localSearch}
                  onChange={handleSearchChange}
                  className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                />
                {localSearch && (
                  <button
                    onClick={clearSearch}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
            </div>

            {/* Results count */}
            <div className="text-sm text-gray-600">
              {store.filteredPractitioners.length} {store.filteredPractitioners.length === 1 ? 'practitioner' : 'practitioners'}
            </div>

            {/* Zoom controls */}
            <div className="flex items-center gap-2 ml-auto">
              <span className="text-xs text-gray-600 mr-2">Zoom</span>
              <button
                onClick={() => store.zoomOut()}
                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={store.pxPerMinute <= 2}
                aria-label="Zoom out"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                </svg>
              </button>
              <button
                onClick={() => store.zoomIn()}
                className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={store.pxPerMinute >= 8}
                aria-label="Zoom in"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </Observer>
  );
}

// Practitioner card in left column
function PractitionerCard({ practitioner, height }: { practitioner: Practitioner; height: number }) {
  return (
    <div
      className="flex items-center px-6 border-b border-gray-200 last:border-b-0 bg-white hover:bg-gray-50 transition-colors"
      style={{ height: `${height}px` }}
    >
      <Avatar id={practitioner.name} name={practitioner.name} sizeClass="h-11 w-11" />
      <div className="ml-4 flex-1 min-w-0">
        <div className="font-semibold text-sm text-gray-900 truncate" title={practitioner.name}>
          {practitioner.name}
        </div>
        <div className="text-xs text-gray-500 truncate mt-0.5">{practitioner.specialty}</div>
        <div className="flex items-center gap-3 mt-1">
          <span className="text-[10px] text-green-600 bg-green-50 px-1.5 py-0.5 rounded">
            {practitioner.availableSlotCount} available
          </span>
          <span className="text-[10px] text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
            {practitioner.reservedSlotCount} booked
          </span>
        </div>
      </div>
    </div>
  );
}

// Schedule row for one practitioner
function PractitionerScheduleRow({
  practitioner,
  rowHeight,
  timelineWidth,
}: {
  practitioner: Practitioner;
  rowHeight: number;
  timelineWidth: number;
}) {
  const store = useScheduleStore();

  return (
    <div 
      className="relative border-b border-gray-200 last:border-b-0 bg-white hover:bg-gray-50/50 transition-colors"
      style={{ height: `${rowHeight}px`, minWidth: `${timelineWidth}px` }}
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
            className="absolute top-0 bottom-0 w-0.5 bg-red-500 pointer-events-none z-20 shadow-sm"
            style={{ left: `${store.nowIndicatorLeftPx}px` }}
            aria-label="Current time"
          />
          <div
            className="absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-red-500 pointer-events-none z-20 shadow-md border-2 border-white"
            style={{ left: `${store.nowIndicatorLeftPx - 5}px` }}
            aria-hidden
          />
        </>
      )}

      {/* Time slots */}
      <div className="relative w-full h-full">
        {practitioner.slots.map((slot) => (
          <ScheduleSlot
            key={`${practitioner.id}-${slot.startMinutes}-${slot.endMinutes}`}
            practitionerId={practitioner.id}
            slot={slot}
          />
        ))}
      </div>
    </div>
  );
}

// Individual time slot
function ScheduleSlot({ 
  practitionerId, 
  slot 
}: { 
  practitionerId: number; 
  slot: TimeSlot;
}) {
  const store = useScheduleStore();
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

  const showText = widthPx > 70;
  const showIcon = widthPx > 35 && widthPx <= 70;

  return (
    <div
      className={clsx(
        "absolute top-0 bottom-0 transition-all duration-200",
        "border-r border-gray-200 last:border-r-0",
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
      <div className="relative h-full">
        {/* Background */}
        <div
          className={clsx(
            "absolute inset-0 m-1 rounded-lg transition-all duration-200",
            // Available
            isAvailable && [
              "bg-white border-2 border-gray-200",
              isHovered && "border-green-400 bg-green-50/30 shadow-md scale-[1.02]"
            ],
            // Reserved
            isReserved && [
              "bg-blue-50 border-2 border-blue-200",
              isHovered && "border-blue-400 bg-blue-100 shadow-lg scale-[1.02]"
            ],
            // Unavailable
            isUnavailable && [
              "bg-amber-50 border-2 border-amber-200",
              isHovered && "border-amber-300 bg-amber-100"
            ]
          )}
        />

        {/* Content */}
        <div className="relative h-full flex items-center justify-center px-2 py-1">
          {/* Available */}
          {isAvailable && (
            <>
              {showIcon && isHovered && (
                <svg className="w-4 h-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                </svg>
              )}
              {showText && isHovered && (
                <span className="text-xs font-semibold text-green-700">Available</span>
              )}
            </>
          )}

          {/* Reserved */}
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
                  {isHovered && widthPx > 110 && (
                    <div className="text-[10px] text-blue-600 truncate mt-0.5">
                      Click to view
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {/* Unavailable */}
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

        {/* Hover overlay */}
        {isHovered && (isAvailable || isReserved) && (
          <div className="absolute inset-0 m-1 rounded-lg pointer-events-none">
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

// Pagination controls at bottom
function PaginationControls() {
  const store = useScheduleStore();

  return (
    <Observer>
      {() => {
        if (store.totalPages <= 1) return null;

        return (
          <div className="px-6 pb-6 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Showing {store.paginationInfo}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => store.previousPage()}
                disabled={!store.hasPreviousPage}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
              >
                Previous
              </button>
              
              <div className="flex items-center gap-1">
                {Array.from({ length: store.totalPages }, (_, i) => i + 1).map((page) => {
                  // Show first, last, current, and adjacent pages
                  const shouldShow = 
                    page === 1 || 
                    page === store.totalPages ||
                    Math.abs(page - store.currentPage) <= 1;

                  if (!shouldShow) {
                    // Show ellipsis
                    if (page === 2 || page === store.totalPages - 1) {
                      return <span key={page} className="px-2 text-gray-400">...</span>;
                    }
                    return null;
                  }

                  return (
                    <button
                      key={page}
                      onClick={() => store.setCurrentPage(page)}
                      className={clsx(
                        "w-10 h-10 rounded-lg text-sm font-medium transition-colors",
                        page === store.currentPage
                          ? "bg-blue-600 text-white"
                          : "border border-gray-300 hover:bg-gray-50"
                      )}
                    >
                      {page}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => store.nextPage()}
                disabled={!store.hasNextPage}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
              >
                Next
              </button>
            </div>
          </div>
        );
      }}
    </Observer>
  );
}
