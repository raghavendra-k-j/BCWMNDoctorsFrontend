import React from "react";
import type { CalendarAppointment } from "../api/model";
import { CalendarViewContext } from "../store";

/**
 * Shared grid layout for header and rows to ensure perfect alignment
 */
export const GridLayout: React.FC<{
    children: React.ReactNode;
    className?: string;
}> = ({ children, className = "" }) => (
    <div
        className={`grid grid-cols-[64px_repeat(7,minmax(128px,1fr))] ${className}`}
    >
        {children}
    </div>
);

/**
 * Renders the sticky header for the week view
 */
export const WeekViewHeader: React.FC<{
    weekDays: Date[];
    dayNames: string[];
}> = ({ weekDays, dayNames }) => (
    <GridLayout className="sticky top-0 bg-(--color-surface) z-30 border-b border-(--color-border-default)">
        <div className="py-3 flex items-center justify-center gap-2"></div>
        {weekDays.map((day, index) => (
            <div
                key={index}
                className="py-3 flex items-center justify-center gap-2 border-r border-(--color-border-default) last:border-r-0"
            >
                <span className="text-sm font-bold text-(--color-text-primary)">
                    {dayNames[day.getDay()]}
                </span>
                <span className="text-sm font-bold text-(--color-text-primary)">
                    {day.getDate()}
                </span>
            </div>
        ))}
    </GridLayout>
);

/**
 * Renders a single appointment card within a time slot
 */
export const AppointmentCard: React.FC<{
    appointment: CalendarAppointment;
    statusColor: string;
    onClick: () => void;
}> = ({ appointment, statusColor, onClick }) => {
    const store = React.useContext(CalendarViewContext)!;

    return (
        <div
            onClick={onClick}
            className={`${statusColor} rounded-md px-2 py-1.5 text-[10px] font-bold hover:brightness-95 transition-all cursor-pointer flex flex-col border border-black/5 shadow-sm z-10 group/apt`}
            title={`${appointment.patientName} | ${appointment.doctorName} | ${appointment.startTime}`}
        >
            <div className="truncate text-(--color-text-strong)">
                {appointment.patientName}
            </div>
            <div className="flex justify-between items-center mt-1 font-medium text-[8px] ">
                {!store.isUserDoctor && (
                    <span className="truncate mr-1 calendar-appt-doctor-name ">{appointment.doctorName}</span>
                )}
                <span className="shrink-0 font-bold calendar-appt-time">{appointment.startTime}</span>
            </div>
        </div>
    );
};

/**
 * Renders a single row for a time slot across all days of the week
 */
export const TimeSlotRow: React.FC<{
    time: string;
    weekDays: Date[];
    onAppointmentClick: (id: string) => void;
    getStatusColor: (status: string) => string;
    getAppointmentsForTimeSlot: (
        day: Date,
        time: string
    ) => CalendarAppointment[];
}> = ({
    time,
    weekDays,
    onAppointmentClick,
    getStatusColor,
    getAppointmentsForTimeSlot
}) => (
        <GridLayout className="min-h-[48px] group">
            {/* Time Label */}
            <div className="text-[10px] flex items-center justify-end pr-2 font-bold uppercase tracking-tighter border-r border-(--color-border-default) text-(--color-text-default)">
                <span>{time.toLowerCase().replace(":00 ", "")}</span>
            </div>

            {/* Day Columns */}
            {weekDays.map((day, index) => {
                const isToday = new Date().toDateString() === day.toDateString();
                const slotAppointments = getAppointmentsForTimeSlot(day, time);

                return (
                    <div
                        key={index}
                        className={`border-b border-r border-(--color-border-default) last:border-r-0 p-1 flex flex-col gap-1 overflow-hidden relative ${isToday ? "bg-amber-50/20" : ""}`}
                    >
                        {slotAppointments.map((apt) => (
                            <AppointmentCard
                                key={apt.id}
                                appointment={apt}
                                statusColor={getStatusColor(apt.status)}
                                onClick={() => onAppointmentClick(apt.id)}
                            />
                        ))}
                    </div>
                );
            })}
        </GridLayout>
    );

