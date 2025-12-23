import React from 'react';
import { Observer } from 'mobx-react-lite';
import { CalendarViewContext } from '../store';
import { CALENDAR_COLORS } from '../constants/colors';
import { CALENDAR_DAY_NAMES, WEEK_VIEW_TIME_SLOTS } from '../constants/config';
import { AppointmentCard } from '../components/AppointmentCard';

export function WeekView() {
    const store = React.useContext(CalendarViewContext)!;
    const dayNames = CALENDAR_DAY_NAMES;
    const timeSlots = WEEK_VIEW_TIME_SLOTS;

    return (
        <Observer>
            {() => {
                const weekDays = store.getWeekDays();

                return (
                    <div className="p-6">
                        <div className="min-w-max">
                            <div className="flex gap-2 mb-4 sticky top-0 bg-(--color-surface) z-10 pb-2">
                                <div className="w-20 flex-shrink-0"></div>
                                {weekDays.map((day, index) => {
                                    const isToday = new Date().toDateString() === day.toDateString();
                                    return (
                                        <div key={index} className="flex-1 min-w-32 text-center">
                                            <div className={`font-semibold ${isToday ? CALENDAR_COLORS.grid.todayText : CALENDAR_COLORS.grid.headerText}`}>
                                                {dayNames[day.getDay()]}
                                            </div>
                                            <div className={`text-2xl mt-1 ${isToday ? CALENDAR_COLORS.grid.todayText : CALENDAR_COLORS.grid.headerText}`}>
                                                {day.getDate()}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {timeSlots.map((time) => (
                                <div key={time} className="flex gap-2 mb-2">
                                    <div className={`w-20 flex-shrink-0 text-sm pt-2 font-medium ${CALENDAR_COLORS.grid.timeSlotText}`}>
                                        {time}
                                    </div>
                                    {weekDays.map((day, index) => {
                                        const slotAppointments = store.getAppointmentsForTimeSlot(day, time);
                                        return (
                                            <div key={index} className={`flex-1 min-w-32 min-h-16 rounded-lg p-2 border ${CALENDAR_COLORS.grid.dayBg} ${CALENDAR_COLORS.grid.dayBorder}`}>
                                                {slotAppointments.map((apt) => (
                                                    <div
                                                        key={apt.id}
                                                        onClick={() => store.navigateToAppointmentDetails(apt.id)}
                                                        className={`${store.getStatusColor(apt.status)} rounded px-2 py-1 text-xs hover:brightness-95 transition-all cursor-pointer mb-1`}
                                                    >
                                                        <div className={`font-semibold truncate ${CALENDAR_COLORS.grid.appointmentText}`}>{apt.patientName}</div>
                                                        <div className={`truncate text-[10px] opacity-75 ${CALENDAR_COLORS.grid.appointmentSubtext}`}>{apt.doctorName}</div>
                                                        <div className={`truncate ${CALENDAR_COLORS.grid.appointmentSubtext}`}>{apt.startTime}</div>
                                                    </div>
                                                ))}
                                            </div>
                                        );
                                    })}
                                </div>
                            ))}
                        </div>
                    </div>
                );
            }}
        </Observer>
    );
}
