import React from 'react';
import { Loader2, X, CalendarDays } from 'lucide-react';
import { Observer } from 'mobx-react-lite';
import { CalendarViewContext } from './store';
import { CALENDAR_COLORS } from './constants/colors';
import { TodaysAppointmentsSidebar } from './components/TodaysAppointmentsSidebar';
import { CalendarControls } from './components/CalendarControls';
import { DayView } from './views/DayView';
import { WeekView } from './views/WeekView';
import { MonthView } from './views/MonthView';

export default function CalendarView() {
    const store = React.useContext(CalendarViewContext)!;

    return (
        <Observer>
            {() => (
                <div className="flex flex-1 gap-6 overflow-hidden">
                    {/* Calendar Section */}
                    <div className="flex-1 flex flex-col overflow-hidden bg-(--color-surface) rounded-lg border border-(--color-border-default)">
                        {/* Compact Controls Header */}
                        <CalendarControls />

                        {/* Calendar Content */}
                        <div className="flex-1 overflow-auto">
                            {store.apptsListState.isLoading ? (
                                <div className="p-12 flex items-center justify-center h-full">
                                    <div className="text-center">
                                        <Loader2 className={`w-12 h-12 animate-spin mx-auto mb-4 ${CALENDAR_COLORS.state.loadingSpinner}`} />
                                        <p className={CALENDAR_COLORS.state.loadingText}>Loading appointments...</p>
                                    </div>
                                </div>
                            ) : store.apptsListState.isError ? (
                                <div className="p-12 flex items-center justify-center h-full">
                                    <div className="text-center">
                                        <div className={`p-3 rounded-full w-fit mx-auto mb-4 ${CALENDAR_COLORS.error.fullPageIcon}`}>
                                            <X className="w-8 h-8" />
                                        </div>
                                        <h3 className={`text-lg font-semibold mb-1 ${CALENDAR_COLORS.state.emptyTitle}`}>Failed to load appointments</h3>
                                        <p className={`mb-4 ${CALENDAR_COLORS.state.emptyText}`}>{store.apptsListState.error?.message}</p>
                                        <button
                                            onClick={() => store.loadAppts()}
                                            className={`px-4 py-2 rounded-lg transition-colors font-medium ${CALENDAR_COLORS.primary.action}`}
                                        >
                                            Try Again
                                        </button>
                                    </div>
                                </div>
                            ) : store.appointments.length === 0 ? (
                                <div className="p-12 flex items-center justify-center h-full">
                                    <div className="text-center">
                                        <CalendarDays className={`w-12 h-12 mx-auto mb-4 ${CALENDAR_COLORS.state.emptyIcon}`} />
                                        <h3 className={`text-lg font-semibold mb-1 ${CALENDAR_COLORS.state.emptyTitle}`}>No appointments found</h3>
                                        <p className={CALENDAR_COLORS.state.emptyText}>There are no appointments for the selected period or filters.</p>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    {store.view === 'day' && <DayView />}
                                    {store.view === 'week' && <WeekView />}
                                    {store.view === 'month' && <MonthView />}
                                </>
                            )}
                        </div>
                    </div>

                    {/* Today's Appointments Sidebar */}
                    <TodaysAppointmentsSidebar />
                </div>
            )}
        </Observer>
    );
}
