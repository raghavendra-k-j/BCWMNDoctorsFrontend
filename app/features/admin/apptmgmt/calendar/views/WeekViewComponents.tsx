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
}> = ({ appointment, statusColor, onClick }) => (
  <div
    onClick={onClick}
    className={`${statusColor} rounded-md px-2 py-1.5 text-[10px] font-bold hover:brightness-95 transition-all cursor-pointer flex flex-col border border-black/5 shadow-sm z-10 group/apt`}
    title={`${appointment.patientName} | ${appointment.doctorName} | ${appointment.startTime}`}
  >
    <div className="truncate leading-tight text-(--color-text-strong)">
      {appointment.patientName}
    </div>
    <div className="flex justify-between items-center mt-1 opacity-70 font-medium text-[8px]">
      <span className="truncate mr-1">{appointment.doctorName}</span>
      <span className="shrink-0 font-bold">{appointment.startTime}</span>
    </div>
  </div>
);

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

/**
 * Renders the current time indicator line for the week view
 */
export function TimeIndicator() {
  const store = React.useContext(CalendarViewContext)!;
  const [now, setNow] = React.useState(new Date());

  React.useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const weekDays = store.getWeekDays();
  const todayIndex = weekDays.findIndex(
    (day) => day.toDateString() === now.toDateString()
  );

  if (todayIndex === -1) return null;

  // Based on min-h-[48px]
  const top = now.getHours() * 48 + (now.getMinutes() / 60) * 48;

  return (
    <div
      className="absolute left-16 right-0 z-20 pointer-events-none flex items-center"
      style={{ top: `${top}px` }}
    >
      <div
        className="absolute border-t-2 border-red-500 flex items-center"
        style={{
          left: `${todayIndex * (100 / 7)}%`,
          width: `${100 / 7}%`
        }}
      >
        {/* Red Triangle on the left of the today column - tip touching the line */}
        <div className="absolute left-0 -translate-x-full">
          <div className="w-0 h-0 border-y-[5px] border-y-transparent border-l-[8px] border-l-red-500" />
        </div>
      </div>
    </div>
  );
}
