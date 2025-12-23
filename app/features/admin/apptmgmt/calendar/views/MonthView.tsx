import React from 'react';
import { Observer } from 'mobx-react-lite';
import { CalendarViewContext } from '../store';
import { CALENDAR_COLORS } from '../constants/colors';
import { CALENDAR_DAY_NAMES } from '../constants/config';

export function MonthView() {
    const store = React.useContext(CalendarViewContext)!;
    const dayNames = CALENDAR_DAY_NAMES;

    return (
        <Observer>
            {() => {
                const { daysInMonth, startingDayOfWeek } = store.getDaysInMonth();
                const calendarDays: (number | null)[] = [];

                for (let i = 0; i < startingDayOfWeek; i++) {
                    calendarDays.push(null);
                }
                for (let day = 1; day <= daysInMonth; day++) {
                    calendarDays.push(day);
                }

                return (
                    <div className="flex flex-col h-full">
                        {/* Fixed Header */}
                        <div className="grid grid-cols-7 gap-4 px-6 py-4 bg-(--color-surface) border-b border-(--color-border-default)">
                            {dayNames.map((day) => (
                                <div key={day} className={`text-center font-semibold ${CALENDAR_COLORS.grid.headerText}`}>
                                    {day}
                                </div>
                            ))}
                        </div>

                        {/* Scrollable Content */}
                        <div className="flex-1 overflow-y-auto">
                            <div className="grid grid-cols-7 gap-4 p-6">
                                {calendarDays.map((day, index) => {
                                    if (!day) {
                                        return <div key={`empty-${index}`} className="aspect-square" />;
                                    }

                                    const dateObj = new Date(store.currentDate.getFullYear(), store.currentDate.getMonth(), day);
                                    const dayAppointments = store.getAppointmentsForDate(dateObj);
                                    const isToday = new Date().toDateString() === dateObj.toDateString();

                                    return (
                                        <div
                                            key={day}
                                            className={`aspect-square rounded-lg p-3 border-2 transition-all cursor-pointer ${CALENDAR_COLORS.grid.dayBg} ${CALENDAR_COLORS.grid.dayHover} ${isToday ? CALENDAR_COLORS.grid.todayBorder + ' ' + CALENDAR_COLORS.grid.todayBg : CALENDAR_COLORS.grid.dayBorder
                                                }`}
                                            onClick={() => {
                                                store.setCurrentDate(dateObj);
                                                store.changeView('day');
                                            }}
                                        >
                                            <div className={`text-sm font-semibold mb-2 ${isToday ? CALENDAR_COLORS.grid.todayText : CALENDAR_COLORS.grid.dayText}`}>
                                                {day}
                                            </div>
                                            <div className="space-y-1 overflow-y-auto max-h-20 scrollbar-thin">
                                                {dayAppointments.slice(0, 3).map((apt) => (
                                                    <div
                                                        key={apt.id}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            store.navigateToAppointmentDetails(apt.id);
                                                        }}
                                                        className={`text-xs ${store.getStatusColor(apt.status)} rounded px-2 py-1 hover:brightness-95 transition-all`}
                                                    >
                                                        <div className={`font-semibold truncate ${CALENDAR_COLORS.grid.appointmentText}`}>{apt.startTime}</div>
                                                        <div className={`truncate ${CALENDAR_COLORS.grid.appointmentSubtext}`}>{apt.patientName}</div>
                                                    </div>
                                                ))}
                                                {dayAppointments.length > 3 && (
                                                    <div className={`text-xs font-medium ${CALENDAR_COLORS.grid.moreText}`}>
                                                        +{dayAppointments.length - 3} more
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                );
            }}
        </Observer>
    );
}
