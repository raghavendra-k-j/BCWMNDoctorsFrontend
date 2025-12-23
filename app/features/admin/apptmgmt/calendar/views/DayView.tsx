import React from 'react';
import { Observer } from 'mobx-react-lite';
import { CalendarViewContext } from '../store';
import { CALENDAR_COLORS } from '../constants/colors';
import { DAY_VIEW_TIME_SLOTS } from '../constants/config';
import { AppointmentCard } from '../components/AppointmentCard';

export function DayView() {
    const store = React.useContext(CalendarViewContext)!;
    const timeSlots = DAY_VIEW_TIME_SLOTS;

    return (
        <Observer>
            {() => (
                <div className="p-6">
                    <div className="space-y-2">
                        {timeSlots.map((time) => {
                            const slotAppointments = store.getAppointmentsForTimeSlot(store.currentDate, time);

                            return (
                                <div key={time} className="flex gap-4 min-h-16">
                                    <div className={`w-24 flex-shrink-0 text-sm pt-2 font-medium ${CALENDAR_COLORS.grid.timeSlotText}`}>
                                        {time}
                                    </div>
                                    <div className={`flex-1 border-l-2 pl-4 py-2 ${CALENDAR_COLORS.grid.timeSlotBorder}`}>
                                        {slotAppointments.map((apt) => (
                                            <AppointmentCard
                                                key={apt.id}
                                                appointment={apt}
                                                onClick={() => store.navigateToAppointmentDetails(apt.id)}
                                                getStatusColor={(status) => store.getStatusColor(status)}
                                            />
                                        ))}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </Observer>
    );
}
