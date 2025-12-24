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
  <div className={`grid grid-cols-[64px_1fr] ${className}`}>{children}</div>
);

/**
 * Renders the sticky header for the day view
 */
export const DayViewHeader: React.FC<{ date: Date }> = ({ date }) => (
  <GridLayout className="sticky top-0 bg-(--color-surface) z-30 border-b border-(--color-border-default)">
    <div className="border-r border-(--color-border-default) bg-(--color-surface)"></div>
    <div className="py-3 flex items-center justify-center gap-2">
      <span className="text-sm font-bold text-(--color-text-primary)">
        {date.toLocaleDateString("en-US", { weekday: "long" })}
      </span>
    </div>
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
    className={`${statusColor} rounded-lg px-4 py-2 text-[10px] font-bold hover:brightness-95 transition-all cursor-pointer whitespace-nowrap flex items-center gap-6 shadow-sm border border-black/5 z-10 min-w-fit group/apt`}
    title={`${appointment.patientName} | ${appointment.code} | ${appointment.doctorName} | ${appointment.status} | ${appointment.paymentStatus}`}
  >
    <div className="flex flex-col">
      <span className="text-[11px] text-(--color-text-strong)">
        {appointment.patientName}
      </span>
      <span className="opacity-60 font-medium text-[9px]">
        {appointment.code}
      </span>
    </div>

    <div className="h-8 w-px bg-black/10 hidden sm:block"></div>

    <div className="flex flex-col hidden sm:flex">
      <span className="opacity-80 font-bold">{appointment.doctorName}</span>
      <span className="opacity-60 font-medium text-[9px]">
        {appointment.startTime} - {appointment.endTime}
      </span>
    </div>

    <div className="flex gap-2 items-center">
      <span className="px-2 py-0.5 rounded-full bg-black/5 text-[8px] uppercase tracking-widest font-bold">
        {appointment.status}
      </span>
      <span className="px-2 py-0.5 rounded-full bg-black/5 text-[8px] uppercase tracking-widest font-bold opacity-60">
        {appointment.paymentStatus}
      </span>
    </div>
  </div>
);

/**
 * Renders a single row for a time slot
 */
export const TimeSlotRow: React.FC<{
  time: string;
  appointments: CalendarAppointment[];
  isToday: boolean;
  onAppointmentClick: (id: string) => void;
  getStatusColor: (status: string) => string;
}> = ({ time, appointments, isToday, onAppointmentClick, getStatusColor }) => (
  <GridLayout className="min-h-[48px] group">
    {/* Time Label */}
    <div className="text-[10px] flex items-center justify-end pr-2 font-bold uppercase tracking-tighter border-r border-(--color-border-default) text-(--color-text-default)">
      <span>{time.toLowerCase().replace(":00 ", "")}</span>
    </div>

    {/* Appointment Area */}
    <div
      className={`border-b border-(--color-border-default) flex items-center gap-3 px-3 py-1 relative ${isToday ? "bg-amber-50/20" : ""}`}
    >
      {appointments.map((apt) => (
        <AppointmentCard
          key={apt.id}
          appointment={apt}
          statusColor={getStatusColor(apt.status)}
          onClick={() => onAppointmentClick(apt.id)}
        />
      ))}
    </div>
  </GridLayout>
);

/**
 * Renders the current time indicator line
 */
export function TimeIndicator() {
  const store = React.useContext(CalendarViewContext)!;
  const [now, setNow] = React.useState(new Date());

  React.useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const isToday = store.currentDate.toDateString() === now.toDateString();
  if (!isToday) return null;

  // Based on min-h-[48px]
  const top = now.getHours() * 48 + (now.getMinutes() / 60) * 48;

  return (
    <div
      className="absolute left-0 right-0 z-20 pointer-events-none flex items-center"
      style={{ top: `${top}px` }}
    >
      {/* Red Triangle on the left axis - tip touching the 64px line */}
      <div className="absolute left-[64px] -translate-x-full">
        <div className="w-0 h-0 border-y-[5px] border-y-transparent border-l-[8px] border-l-red-500" />
      </div>

      {/* Red Line spanning the appointment area */}
      <div className="ml-16 flex-1 border-t-2 border-red-500" />
    </div>
  );
}
