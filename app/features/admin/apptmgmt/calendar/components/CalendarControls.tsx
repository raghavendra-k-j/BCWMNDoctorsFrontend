import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Observer } from 'mobx-react-lite';
import { CalendarViewContext } from '../store';
import { CALENDAR_COLORS } from '../constants/colors';
import { ApptStatus } from "@/domain/appt/models/appt-status";
import { CALENDAR_VIEW_OPTIONS } from '../constants/config';

export function CalendarControls() {
    const store = React.useContext(CalendarViewContext)!;

    return (
        <Observer>
            {() => (
                <div className="flex items-center justify-between px-6 py-4 bg-(--color-surface) border-b border-(--color-border-default)">
                    <div className="flex items-center gap-3">
                        {/* View Toggle */}
                        <div className={`flex rounded-lg p-1 ${CALENDAR_COLORS.controls.viewToggleContainer}`}>
                            {CALENDAR_VIEW_OPTIONS.map((v) => (
                                <button
                                    key={v}
                                    onClick={() => store.changeView(v.toLowerCase() as any)}
                                    className={`px-3 py-1 rounded text-sm transition-colors font-medium ${store.view === v.toLowerCase()
                                        ? CALENDAR_COLORS.controls.viewToggleActive
                                        : CALENDAR_COLORS.controls.viewToggleInactive
                                        }`}
                                >
                                    {v}
                                </button>
                            ))}
                        </div>

                        {/* Navigation Controls */}
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                aria-label="Previous"
                                onClick={() => store.navigateCalendar(-1)}
                                className={`p-1.5 rounded-lg transition-colors ${CALENDAR_COLORS.controls.navButtonHover}`}
                            >
                                <ChevronLeft className={`w-4 h-4 ${CALENDAR_COLORS.controls.navIcon}`} />
                            </button>
                            <button
                                onClick={() => store.setToday()}
                                className={`px-3 py-1.5 text-sm rounded-lg transition-colors font-medium ${CALENDAR_COLORS.controls.todayButton}`}
                            >
                                Today
                            </button>
                            <button
                                type="button"
                                aria-label="Next"
                                onClick={() => store.navigateCalendar(1)}
                                className={`p-1.5 rounded-lg transition-colors ${CALENDAR_COLORS.controls.navButtonHover}`}
                            >
                                <ChevronRight className={`w-4 h-4 ${CALENDAR_COLORS.controls.navIcon}`} />
                            </button>
                        </div>

                        <span className={`ml-2 font-semibold text-sm ${CALENDAR_COLORS.controls.dateRangeText}`}>
                            {store.getDateRangeText()}
                        </span>
                    </div>

                    {/* Legend */}
                    <div className="flex items-center gap-4">
                        <span className="text-xs font-semibold text-(--color-text-secondary)">Legend:</span>
                        {ApptStatus.list.map(status => (
                            <div key={status.value} className="flex items-center gap-1.5">
                                <div className={`w-4 h-4 rounded ${store.getStatusColor(status.value)}`}></div>
                                <span className="text-xs text-(--color-text-secondary)">{status.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </Observer>
    );
}
