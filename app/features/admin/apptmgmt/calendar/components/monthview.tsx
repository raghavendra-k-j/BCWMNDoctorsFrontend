import React from "react";
import type { CalendarAppointment } from "../api/model";

/**
 * Renders the header row with day names (Sun, Mon, etc.)
 */
export const MonthHeader: React.FC<{ dayNames: string[] }> = ({ dayNames }) => (
  <div className="grid grid-cols-7 bg-(--color-surface) border-b border-(--color-border-default) sticky top-0 z-30">
    {dayNames.map((day) => (
      <div
        key={day}
        className="py-3 text-center border-r border-(--color-border-default) last:border-r-0"
      >
        <span className="text-sm font-bold text-(--color-text-primary)">
          {day}
        </span>
      </div>
    ))}
  </div>
);

/**
 * Renders an empty cell for days outside the current month
 */
export const EmptyDayCell: React.FC<{ index: number }> = ({ index }) => (
  <div
    key={`empty-${index}`}
    className="min-h-[120px] bg-(--color-neutral-50)/30 border-b border-r border-(--color-border-default)"
  />
);

/**
 * Renders a single appointment item within a day cell
 */
export const AppointmentItem: React.FC<{
  appointment: CalendarAppointment;
  statusColor: string;
  onClick: (e: React.MouseEvent) => void;
}> = ({ appointment, statusColor, onClick }) => (
  <div
    onClick={onClick}
    className={`text-sm-m  ${statusColor} rounded px-1.5 py-1 hover:brightness-95 transition-all truncate border border-black/5 shadow-xs`}
    title={`${appointment.patientName} (${appointment.startTime})`}
  >
    <span className="mr-1">
      {appointment.startTime.replace(":00 ", "")}
    </span>
    <span>{appointment.patientName}</span>
  </div>
);

/**
 * Renders a single day cell with its appointments
 */
export const DayCell: React.FC<{
  day: number;
  isToday: boolean;
  isOtherMonth?: boolean;
  appointments: CalendarAppointment[];
  onClick: () => void;
  onAppointmentClick: (id: string) => void;
  getStatusColor: (status: string) => string;
}> = ({
  day,
  isToday,
  isOtherMonth,
  appointments,
  onClick,
  onAppointmentClick,
  getStatusColor
}) => (
    <div
      className={`min-h-[120px] p-2 border-b border-r border-(--color-border-default) transition-all cursor-pointer group hover:bg-(--color-neutral-50)/50 ${isToday ? "calendar-current-bg" : "bg-(--color-surface)"
        }`}
      onClick={onClick}
    >
      <div className="flex justify-between items-start mb-2">
        <span className={`text-sm w-6 h-6 flex items-center justify-center ${isOtherMonth ? "font-normal text-(--color-text-tertiary)" : "font-normal text-(--color-text-primary)"
          }`}>
          {day}
        </span>
      </div>

      <div className="space-y-1">
        {appointments.slice(0, 4).map((apt) => (
          <AppointmentItem
            key={apt.id}
            appointment={apt}
            statusColor={getStatusColor(apt.status)}
            onClick={(e) => {
              e.stopPropagation();
              onAppointmentClick(apt.id);
            }}
          />
        ))}
        {appointments.length > 4 && (
          <div className="text-xs  font-bold text-(--color-text-primary) pl-1 pt-0.5">
            + {appointments.length - 4} more
          </div>
        )}
      </div>
    </div>
  );
