import React from "react";
import { Observer } from "mobx-react-lite";
import { CalendarViewContext } from "./store";
import { TodaysAppointmentsSidebar } from "./components/todaysappsidebar";
import {
  CALENDAR_DAY_NAMES,
  DAY_VIEW_TIME_SLOTS,
  WEEK_VIEW_TIME_SLOTS
} from "./constants/config";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { AdminPageEmpty } from "@/features/shared/components/states/admin-page-empty";
import { CalendarDays } from "lucide-react";

// Import presentational components from the views folder
import {
  DayViewHeader,
  TimeSlotRow as DayTimeSlotRow,
} from "./views/dayview";

import {
  WeekViewHeader,
  TimeSlotRow as WeekTimeSlotRow,
} from "./views/weekview";
import {
  ViewToggle,
  NavigationButtons,
  StatusLegend
} from "./components/calendartopsection";
import { MonthHeader, EmptyDayCell, DayCell } from "./views/monthview";

// --- Calendar Controls Component ---
function CalendarControls() {
  const store = React.useContext(CalendarViewContext)!;

  return (
    <Observer>
      {() => (
        <div className="px-3 xl:px-6 py-2 xl:py-2.5 bg-(--color-surface) border-b border-(--color-border-default)">
          {/* Wide Screen (> 1719px): Single row with everything */}
          <div className="hidden 2xl:flex items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <ViewToggle
                currentView={store.view}
                onViewChange={(v) => store.changeView(v as any)}
              />
              <NavigationButtons
                onNavigate={(dir) => store.navigateCalendar(dir)}
                onToday={() => store.setToday()}
              />
              <h2 className="text-sm font-bold tracking-tight text-(--color-text-strong) ml-4">
                {store.getDateRangeText()}
              </h2>
            </div>
            <StatusLegend
              getStatusColor={(status) => store.getStatusColor(status)}
            />
          </div>

          {/* Small/Medium Screen (≤ 1719px): Two rows */}
          <div className="flex 2xl:hidden flex-col gap-2">
            {/* Row 1: View Toggle + Navigation + Date */}
            <div className="flex items-center gap-2 xl:gap-4">
              <ViewToggle
                currentView={store.view}
                onViewChange={(v) => store.changeView(v as any)}
              />
              <NavigationButtons
                onNavigate={(dir) => store.navigateCalendar(dir)}
                onToday={() => store.setToday()}
              />
              <h2 className="text-xs xl:text-sm font-bold tracking-tight text-(--color-text-strong)">
                {store.getDateRangeText()}
              </h2>
            </div>

            {/* Row 2: Legend */}
            <div className="flex items-center">
              <StatusLegend
                getStatusColor={(status) => store.getStatusColor(status)}
              />
            </div>
          </div>
        </div>
      )}
    </Observer>
  );
}

// --- Month View Component ---
function MonthView() {
  const store = React.useContext(CalendarViewContext)!;
  const dayNames = CALENDAR_DAY_NAMES;

  return (
    <Observer>
      {() => {
        const { daysInMonth, startingDayOfWeek } = store.getDaysInMonth();
        const calendarDays: (number | null)[] = [];

        for (let i = 0; i < startingDayOfWeek; i++) calendarDays.push(null);
        for (let day = 1; day <= daysInMonth; day++) calendarDays.push(day);

        return (
          <div className="flex flex-col h-full overflow-hidden">
            <MonthHeader dayNames={dayNames} />
            <div className="flex-1 overflow-y-auto">
              <div className="grid grid-cols-7 min-h-full">
                {calendarDays.map((day, index) => {
                  if (!day)
                    return (
                      <EmptyDayCell key={`empty-${index}`} index={index} />
                    );

                  const dateObj = new Date(
                    store.currentDate.getFullYear(),
                    store.currentDate.getMonth(),
                    day
                  );
                  const dayAppointments = store.getAppointmentsForDate(dateObj);
                  const isToday =
                    new Date().toDateString() === dateObj.toDateString();

                  return (
                    <DayCell
                      key={day}
                      day={day}
                      isToday={isToday}
                      appointments={dayAppointments}
                      onClick={() => {
                        store.setCurrentDate(dateObj);
                        store.changeView("day");
                      }}
                      onAppointmentClick={(id) =>
                        store.navigateToAppointmentDetails(id)
                      }
                      getStatusColor={(status) => store.getStatusColor(status)}
                    />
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

// --- Day View Component ---
function DayView() {
  const store = React.useContext(CalendarViewContext)!;
  const timeSlots = DAY_VIEW_TIME_SLOTS;

  return (
    <Observer>
      {() => {
        const isToday =
          store.currentDate.toDateString() === new Date().toDateString();

        return (
          <div className="flex flex-col h-full overflow-hidden">
            <div className="flex-1 overflow-auto">
              <div className="min-w-[800px] flex flex-col">
                <DayViewHeader date={store.currentDate} />
                <div className="relative">
                  {/* <DayTimeIndicator /> */}
                  {timeSlots.map((time) => (
                    <DayTimeSlotRow
                      key={time}
                      time={time}
                      appointments={store.getAppointmentsForTimeSlot(
                        store.currentDate,
                        time
                      )}
                      isToday={isToday}
                      onAppointmentClick={(id) =>
                        store.navigateToAppointmentDetails(id)
                      }
                      getStatusColor={(status) => store.getStatusColor(status)}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      }}
    </Observer>
  );
}

// --- Week View Component ---
function WeekView() {
  const store = React.useContext(CalendarViewContext)!;
  const dayNames = CALENDAR_DAY_NAMES;
  const timeSlots = WEEK_VIEW_TIME_SLOTS;

  return (
    <Observer>
      {() => {
        const weekDays = store.getWeekDays();

        return (
          <div className="flex flex-col h-full overflow-hidden">
            <div className="flex-1 overflow-auto">
              <div className="min-w-max flex flex-col">
                <WeekViewHeader weekDays={weekDays} dayNames={dayNames} />
                <div className="relative">
                  {timeSlots.map((time) => (
                    <WeekTimeSlotRow
                      key={time}
                      time={time}
                      weekDays={weekDays}
                      onAppointmentClick={(id) =>
                        store.navigateToAppointmentDetails(id)
                      }
                      getStatusColor={(status) => store.getStatusColor(status)}
                      getAppointmentsForTimeSlot={(day, time) =>
                        store.getAppointmentsForTimeSlot(day, time)
                      }
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      }}
    </Observer>
  );
}

// --- Main Calendar View ---
export default function CalendarView() {
  const store = React.useContext(CalendarViewContext)!;

  return (
    <Observer>
      {() => {
        const { apptsListState, appointments, view } = store;

        return (
          <div className="flex flex-1 gap-6 overflow-hidden">
            <div className="flex-1 flex flex-col overflow-hidden bg-(--color-surface) rounded-lg border border-(--color-border-default)">
              <CalendarControls />

              <div className="flex-1 overflow-auto">
                {apptsListState.isLoading && <AdminPageLoader />}

                {apptsListState.isError && (
                  <AdminPageError
                    appError={apptsListState.error}
                    onRetry={() => store.loadAppts()}
                  />
                )}

                {!apptsListState.isLoading &&
                  !apptsListState.isError &&
                  appointments.length === 0 && (
                    <AdminPageEmpty
                      message="No appointments found"
                      description="There are no appointments for the selected period or filters."
                      icon={CalendarDays}
                    />
                  )}

                {!apptsListState.isLoading &&
                  !apptsListState.isError &&
                  appointments.length > 0 && (
                    <>
                      {view === "day" && <DayView />}
                      {view === "week" && <WeekView />}
                      {view === "month" && <MonthView />}
                    </>
                  )}
              </div>
            </div>
            <TodaysAppointmentsSidebar />
          </div>
        );
      }}
    </Observer>
  );
}
