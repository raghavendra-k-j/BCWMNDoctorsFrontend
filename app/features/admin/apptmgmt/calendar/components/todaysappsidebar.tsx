import React from "react";
import { Observer } from "mobx-react-lite";
import { CalendarViewContext } from "../store";
import { Calendar, Search, AlertCircle, Play } from "lucide-react";
import { ApptStatus } from "@/domain/appt/models/appt-status";
import type { CalendarAppointment } from "../api/model";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageEmpty } from "@/features/shared/components/states/admin-page-empty";

// --- Sub-components ---

const SidebarHeader = ({
  activeCount,
  isCollapsed
}: {
  activeCount: number;
  isCollapsed: boolean;
}) => (
  <div
    className={`p-3 flex items-center ${isCollapsed ? "flex-col h-full py-4 gap-4" : "justify-between border-b"} border-(--color-border-default)`}
  >
    {isCollapsed ? (
      <div className="flex-1 flex items-center justify-center min-h-0">
        <span className="[writing-mode:vertical-rl] rotate-180 text-sm font-semibold text-(--color-text-strong) whitespace-nowrap flex items-center gap-2">
          Today's Appointments
          <span className="text-xs px-1.5 py-0.5 rounded-full bg-(--color-neutral-100) text-(--color-text-secondary)">
            {activeCount}
          </span>
        </span>
      </div>
    ) : (
      <>
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-(--color-primary-600)" />
          <h2 className="font-semibold text-base text-(--color-text-strong)">
            Today's Appointments
          </h2>
        </div>
        <div className="px-2.5 py-0.5 rounded-full text-s font-medium bg-(--color-neutral-100) text-(--color-text-secondary)">
          Active Count: {activeCount}
        </div>
      </>
    )}
  </div>
);

const StatusSummary = ({
  summaryCounts,
  isUserDoctor
}: {
  summaryCounts: Record<string, number>;
  isUserDoctor: boolean;
}) => (
  <div className="flex gap-2 mb-5 overflow-x-auto pb-2 scrollbar-none">
    {ApptStatus.list
      .filter((status) => status.value !== ApptStatus.DRAFT.value)
      .map((status) => {
        const count = summaryCounts[status.value] || 0;
        const statusClass = `status-${status.value.toLowerCase()}`;

        return (
          <div
            key={status.value}
            className={`flex-shrink-0 w-[80px] flex flex-col items-center justify-center py-2 px-2 rounded-xl border border-transparent transition-all ${statusClass} shadow-sm`}
          >
            <div className="text-lg font-bold leading-none mb-1">{count}</div>
            <div className="text-[10px] font-semibold uppercase tracking-tight opacity-70 truncate w-full text-center">
              {status.label}
            </div>
          </div>
        );
      })}
  </div>
);

const SidebarFilters = ({
  today,
  activeTab,
  onTabChange,
  isUserDoctor
}: {
  today: Date;
  activeTab: "patient" | "doctor";
  onTabChange: (tab: "patient" | "doctor") => void;
  isUserDoctor: boolean;
}) => (
  <div className="flex items-center justify-between mb-3">
    <div className="text-xs uppercase tracking-wider text-(--color-text-secondary)">
      {today.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
    </div>
    {!isUserDoctor && (
      <div className="flex p-0.5 rounded-lg bg-(--color-neutral-100)">
        {(["patient", "doctor"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => onTabChange(tab)}
            className={`px-3 py-1 rounded-md text-[11px] font-semibold transition-all ${activeTab === tab
              ? "bg-(--color-surface) text-(--color-primary-600) shadow-sm"
              : "text-(--color-text-secondary) hover:text-(--color-text-strong)"
              }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>
    )}
  </div>
);

const AppointmentRow = ({
  appointment,
  activeTab,
  onClick
}: {
  appointment: CalendarAppointment;
  activeTab: "patient" | "doctor";
  onClick: () => void;
}) => {
  const getStatusBadgeStyle = (status: string) => {
    const statusEnum = ApptStatus.fromValue(status);
    return statusEnum ? `status-${statusEnum.value.toLowerCase()}` : "status-default";
  };

  return (
    <div
      onClick={onClick}
      className="grid grid-cols-[1.5fr_1fr_1fr] gap-2 items-center px-4 py-3 hover:bg-(--color-neutral-50) transition-all cursor-pointer group"
    >
      <div className="overflow-hidden">
        <span
          className="text-xs truncate block text-(--color-text-strong)"
          title={activeTab === "patient" ? appointment.patientName : appointment.doctorName}
        >
          {activeTab === "patient" ? appointment.patientName : appointment.doctorName}
        </span>
      </div>
      <div className="text-xs font-medium">{appointment.startTime}</div>
      <div className="flex justify-end pr-2">
        <span className={`text-xs px-2 py-0.5 rounded-full border uppercase tracking-tighter truncate ${getStatusBadgeStyle(appointment.status)}`}>
          {appointment.status}
        </span>
      </div>
    </div>
  );
};

const AppointmentList = ({
  appointments,
  activeTab,
  onAppointmentClick,
  listState,
  onRetry
}: {
  appointments: CalendarAppointment[];
  activeTab: "patient" | "doctor";
  onAppointmentClick: (id: string) => void;
  listState: any;
  onRetry: () => void;
}) => (
  <div className="flex flex-col">
    <div className="grid grid-cols-[1.5fr_1fr_1fr] gap-2 px-4 py-2.5 text-[10px] font-bold uppercase tracking-widest border-y border-(--color-border-default) bg-(--color-neutral-50) text-(--color-text-strong)">
      <div>{activeTab === "patient" ? "Patient" : "Doctor"}</div>
      <div>Time</div>
      <div className="text-right pr-2">Status</div>
    </div>

    <div className="divide-y divide-(--color-border-default)">
      {listState.isLoading ? (
        <div className="text-center py-10 text-(--color-text-tertiary)">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-(--color-primary-600) mx-auto mb-2"></div>
          <p className="text-sm font-medium">Loading appointments...</p>
        </div>
      ) : listState.isError ? (
        <div className="py-10">
          <AdminPageError
            appError={listState.error}
            onRetry={onRetry}
          />
        </div>
      ) : appointments.length === 0 ? (
        <div className="py-10">
          <AdminPageEmpty
            message="No appointments found"
            description="There are no appointments for today."
            icon={Search}
          />
        </div>
      ) : (
        appointments.map((apt) => (
          <AppointmentRow
            key={apt.id}
            appointment={apt}
            activeTab={activeTab}
            onClick={() => onAppointmentClick(apt.id)}
          />
        ))
      )}
    </div>
  </div>
);

// --- Main Component ---

export function TodaysAppointmentsSidebar() {
  const store = React.useContext(CalendarViewContext)!;
  const [activeTab, setActiveTab] = React.useState<"patient" | "doctor">("patient");
  const [isCollapsed, setIsCollapsed] = React.useState(false);

  return (
    <Observer>
      {() => {
        const today = new Date();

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
            apt.patientName.toLowerCase().includes(store.sidebarSearchQuery.toLowerCase());

          return isToday && matchesDoctor && matchesSearch;
        });

        const summaryCounts = todaysAppointments.reduce((acc, curr) => {
          acc[curr.status] = (acc[curr.status] || 0) + 1;
          return acc;
        }, {} as Record<string, number>);

        const activeCount = todaysAppointments.filter(
          apt => apt.status !== ApptStatus.CANCELLED.value && apt.status !== ApptStatus.DRAFT.value
        ).length;

        return (
          <div
            className={`${isCollapsed ? "w-14" : "w-80 xl:w-96"} relative flex flex-col h-full bg-(--color-surface) border-l border-r border-(--color-border-default) transition-all duration-300 ease-in-out`}
          >
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="absolute -left-3 top-6 z-50 p-1.5 bg-white rounded-full shadow-md border border-(--color-border-default) hover:bg-gray-50 transition-colors flex items-center justify-center"
              title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              <Play
                className={`w-2.5 h-2.5 text-blue-900 fill-blue-900 ${isCollapsed ? "rotate-180" : ""}`}
              />
            </button>

            <div className="flex flex-col h-full overflow-hidden">
              <SidebarHeader
                activeCount={activeCount}
                isCollapsed={isCollapsed}
              />

              {!isCollapsed && (
                <div className="flex-1 overflow-y-auto">
                  <div className="px-4 pt-4">
                    <StatusSummary
                      summaryCounts={summaryCounts}
                      isUserDoctor={store.isUserDoctor}
                    />
                    <SidebarFilters
                      today={today}
                      activeTab={activeTab}
                      onTabChange={setActiveTab}
                      isUserDoctor={store.isUserDoctor}
                    />
                  </div>

                  <AppointmentList
                    appointments={todaysAppointments}
                    activeTab={activeTab}
                    onAppointmentClick={(id) => store.navigateToAppointmentDetails(id)}
                    listState={store.apptsListState}
                    onRetry={() => store.loadAppts()}
                  />
                </div>
              )}
            </div>
          </div>
        );
      }}
    </Observer>
  );
}
