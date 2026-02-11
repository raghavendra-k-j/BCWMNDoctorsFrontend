import React from "react";
import type { CalendarAppointment } from "../api/model";
import { CalendarViewContext } from "../store";
import { Badge } from "@/ui/components/badge/badge";
import { ApptStatus } from "@/domain/appt/models/appt-status";

const getBadgeVariant = (status: string): "default" | "secondary" | "destructive" | "outline" | "success" | "warning" => {
  // We will override colors with custom classes, but this provides a fallback
  switch (status) {
    case ApptStatus.CONFIRMED.value:
      return "success";
    case ApptStatus.CANCELLED.value:
      return "destructive";
    case ApptStatus.COMPLETED.value:
      return "secondary";
    case ApptStatus.TENTATIVE.value:
      return "warning";
    default:
      return "outline";
  }
};

const getStatusClass = (status: string): string => {
  return `status-${status.toLowerCase()}`;
};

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
}> = ({ appointment, statusColor, onClick }) => {
  const store = React.useContext(CalendarViewContext)!;

  return (
    <div
      onClick={onClick}
      className={`${statusColor} rounded-md px-3 py-2 text-sm-m hover:brightness-95 transition-all cursor-pointer flex items-center gap-3 shadow-sm border border-black/5 z-10 w-full group/apt`}
      title={`${appointment.patientName} | ${appointment.id} | ${appointment.doctorName} | ${appointment.status} | ${appointment.paymentStatus}`}
    >
      <span className="font-medium text-sm whitespace-nowrap shrink-0">
        {appointment.startTime}
      </span>

      <span className="text-sm font-medium truncate text-(--color-text-strong) flex-1">
        {appointment.patientName}
      </span>

      <Badge variant="outline" className={`h-5 px-1.5 text-[10px] border-0 ${getStatusClass(appointment.status)}`}>
        {ApptStatus.fromValue(appointment.status)?.label || appointment.status}
      </Badge>

      <div className="flex justify-between items-center mt-1  ">
        {!store.isUserDoctor && (
          <span className="truncate mr-1">{appointment.doctorName}</span>
        )}

      </div>

      <span className="opacity-60 font-medium text-xs truncate shrink-0">
        {appointment.id}
      </span>
    </div>
  );
};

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
    <div className="text-sm-m flex  justify-end pr-2 font-bold uppercase tracking-tighter border-r border-(--color-border-default) text-(--color-text-default)">
      <span>{time.toLowerCase().replace(":00 ", "")}</span>
    </div>

    {/* Appointment Area */}
    <div
      className={`border-b border-(--color-border-default) flex flex-col gap-1 px-2 py-1 relative ${isToday ? "calendar-current-bg" : ""}`}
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