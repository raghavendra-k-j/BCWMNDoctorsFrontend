import React from "react";
import { Observer } from "mobx-react-lite";
import { CalendarViewContext } from "../store";
import { Calendar } from "lucide-react";
import { ApptStatus } from "@/domain/appt/models/appt-status";
import { CALENDAR_COLORS } from "../constants/colors";

export function TodaysAppointmentsSidebar() {
  const store = React.useContext(CalendarViewContext)!;
  const [activeTab, setActiveTab] = React.useState<"patient" | "doctor">(
    "patient"
  );

  return (
    <Observer>
      {() => {
        const today = new Date();

        // Get appointments for today, respecting ONLY the sidebar filters
        const todaysAppointments = store.appointments.filter((apt) => {
          const isToday =
            apt.date.getDate() === today.getDate() &&
            apt.date.getMonth() === today.getMonth() &&
            apt.date.getFullYear() === today.getFullYear();

          const matchesDoctor =
            !store.sidebarDoctorFilter ||
            String(apt.doctorId) === String(store.sidebarDoctorFilter);
          const matchesSearch =
            !store.sidebarSearchQuery ||
            apt.patientName
              .toLowerCase()
              .includes(store.sidebarSearchQuery.toLowerCase());

          return isToday && matchesDoctor && matchesSearch;
        });

        // Calculate summary counts dynamically based on ApptStatus
        const summaryCounts = todaysAppointments.reduce(
          (acc, curr) => {
            acc[curr.status] = (acc[curr.status] || 0) + 1;
            return acc;
          },
          {} as Record<string, number>
        );

        const getStatusDotColor = (status: string) => {
          const statusKey = status as keyof typeof CALENDAR_COLORS.status;
          return (
            CALENDAR_COLORS.status[statusKey] || CALENDAR_COLORS.status.DEFAULT
          ).dot;
        };

        const getStatusBadgeStyle = (status: string) => {
          const statusKey = status as keyof typeof CALENDAR_COLORS.status;
          return (
            CALENDAR_COLORS.status[statusKey] || CALENDAR_COLORS.status.DEFAULT
          ).badge;
        };

        return (
          <div
            className={`w-96 flex flex-col h-full overflow-hidden ${CALENDAR_COLORS.sidebar.container}`}
          >
            {/* Header */}
            <div className="p-3 flex items-center justify-between border-b border-(--color-border-default)">
              <div className="flex items-center gap-2">
                <Calendar
                  className={`w-4 h-4 ${CALENDAR_COLORS.sidebar.headerIcon}`}
                />
                <h2
                  className={`font-semibold text-base ${CALENDAR_COLORS.sidebar.headerTitle}`}
                >
                  Today's Appointments
                </h2>
              </div>
              <div
                className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${CALENDAR_COLORS.sidebar.totalBadge}`}
              >
                Total Count: {todaysAppointments.length}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto">
              <div className="px-4 pt-4">
                {/* Compact Summary Dashboard */}
                <div className="flex gap-2 mb-5 overflow-x-auto pb-2 scrollbar-none">
                  {ApptStatus.list.map((status) => {
                    const count = summaryCounts[status.value] || 0;
                    const statusKey =
                      status.value as keyof typeof CALENDAR_COLORS.status;
                    const colorConfig =
                      CALENDAR_COLORS.status[statusKey] ||
                      CALENDAR_COLORS.status.DEFAULT;

                    return (
                      <div
                        key={status.value}
                        className={`flex-shrink-0 w-[80px] flex flex-col items-center justify-center py-2 px-2 rounded-xl border border-transparent transition-all ${colorConfig.badge} shadow-sm`}
                      >
                        <div className="text-lg font-bold leading-none mb-1">
                          {count}
                        </div>
                        <div
                          className={`text-[10px] font-semibold uppercase tracking-tight opacity-70 truncate w-full text-center`}
                        >
                          {status.label}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Date & View Toggle Section */}
                <div className="flex items-center justify-between mb-3">
                  <div
                    className={`text-xs  uppercase tracking-wider ${CALENDAR_COLORS.sidebar.dateHeader}`}
                  >
                    {today.toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric"
                    })}
                  </div>
                  {/*not visisble to doctor*/}
                  {!store.isUserDoctor && (
                    <div
                      className={`flex p-0.5 rounded-lg ${CALENDAR_COLORS.controls.viewToggleContainer}`}
                    >
                      <button
                        onClick={() => setActiveTab("patient")}
                        className={`px-3 py-1 rounded-md text-[11px] font-semibold transition-all ${activeTab === "patient"
                          ? CALENDAR_COLORS.controls.viewToggleActive
                          : CALENDAR_COLORS.controls.viewToggleInactive
                          }`}
                      >
                        Patient
                      </button>
                      <button
                        onClick={() => setActiveTab("doctor")}
                        className={`px-3 py-1 rounded-md text-[11px] font-semibold transition-all ${activeTab === "doctor"
                          ? CALENDAR_COLORS.controls.viewToggleActive
                          : CALENDAR_COLORS.controls.viewToggleInactive
                          }`}
                      >
                        Doctor
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Appointment Table - Full Width */}
              <div className="flex flex-col">
                {/* Table Header */}
                <div
                  className={`grid grid-cols-[1.5fr_1fr_1fr] gap-2 px-4 py-2.5 text-[10px] font-bold uppercase tracking-widest border-y border-(--color-border-default) ${CALENDAR_COLORS.sidebar.listHeader}`}
                >
                  <div>{activeTab === "patient" ? "Patient" : "Doctor"}</div>
                  <div>Time</div>
                  <div className="text-right pr-2">Status</div>
                </div>

                {/* Table Body */}
                <div className="divide-y divide-(--color-border-default)">
                  {todaysAppointments.length === 0 ? (
                    <div
                      className={`text-center py-10 ${CALENDAR_COLORS.sidebar.emptyText}`}
                    >
                      <p className="text-sm font-medium">
                        No appointments today
                      </p>
                    </div>
                  ) : (
                    todaysAppointments.map((apt) => (
                      <div
                        key={apt.id}
                        onClick={() =>
                          store.navigateToAppointmentDetails(apt.id)
                        }
                        className="grid grid-cols-[1.5fr_1fr_1fr] gap-2 items-center px-4 py-3 hover:bg-(--color-neutral-50) transition-all cursor-pointer group"
                      >
                        {/* Name (Patient or Doctor) */}
                        <div className="overflow-hidden">
                          <span
                            className={`text-xs truncate block ${CALENDAR_COLORS.sidebar.patientName}`}
                            title={
                              activeTab === "patient"
                                ? apt.patientName
                                : apt.doctorName
                            }
                          >
                            {activeTab === "patient"
                              ? apt.patientName
                              : apt.doctorName}
                          </span>
                        </div>

                        {/* Time */}
                        <div
                          className={`text-xs font-medium ${CALENDAR_COLORS.sidebar.timeText}`}
                        >
                          {apt.startTime}
                        </div>

                        {/* Status */}
                        <div className="flex justify-end pr-2">
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded-full border font-bold uppercase tracking-tighter truncate ${getStatusBadgeStyle(apt.status)}`}
                          >
                            {apt.status}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      }}
    </Observer>
  );
}
