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

import {
  DayViewHeader,
  TimeSlotRow as DayTimeSlotRow,
} from "./components/dayview";

import {
  WeekViewHeader,
  TimeSlotRow as WeekTimeSlotRow,
} from "./components/weekview";
import {
  ViewToggle,
  NavigationButtons,
  StatusLegend,
  DateRangeDisplay
} from "./components/calendartopsection";
import { MonthHeader, DayCell } from "./components/monthview";

function CalendarControls() {
  const store = React.useContext(CalendarViewContext)!;

  return (
    <Observer>
      {() => (
        <div className="px-3 xl:px-6 py-2.5 bg-(--color-surface) border-b border-(--color-border-default) flex flex-col min-[1844px]:flex-row items-start min-[1844px]:items-center justify-start gap-3 min-[1844px]:gap-12">
          <div className="flex items-center gap-2 xl:gap-6 flex-wrap sm:flex-nowrap">
            <ViewToggle
              currentView={store.view}
              onViewChange={(v) => store.changeView(v as any)}
            />
            <NavigationButtons
              onNavigate={(dir) => store.navigateCalendar(dir)}
              onToday={() => store.setToday()}
            />
            <DateRangeDisplay text={store.getDateRangeText()} />
          </div>
          <StatusLegend
            getStatusColor={(status) => store.getStatusColor(status)}
            isUserDoctor={store.isUserDoctor}
          />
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
        const year = store.currentDate.getFullYear();
        const month = store.currentDate.getMonth();

        const calendarDays: { day: number; date: Date; isOtherMonth: boolean }[] = [];

        // Previous month days
        const prevMonthLastDay = new Date(year, month, 0).getDate();
        for (let i = startingDayOfWeek - 1; i >= 0; i--) {
          const d = prevMonthLastDay - i;
          calendarDays.push({
            day: d,
            date: new Date(year, month - 1, d),
            isOtherMonth: true
          });
        }

        // Current month days
        for (let day = 1; day <= daysInMonth; day++) {
          calendarDays.push({
            day: day,
            date: new Date(year, month, day),
            isOtherMonth: false
          });
        }

        // Next month days to fill 42 cells (6 rows)
        const nextMonthDaysNeeded = 42 - calendarDays.length;
        for (let i = 1; i <= nextMonthDaysNeeded; i++) {
          calendarDays.push({
            day: i,
            date: new Date(year, month + 1, i),
            isOtherMonth: true
          });
        }

        return (
          <div className="flex flex-col h-full overflow-hidden">
            <div className="flex-1 overflow-y-auto">
              <MonthHeader dayNames={dayNames} />
              <div className="grid grid-cols-7 min-h-full [&>*:nth-child(7n)]:border-r-0">
                {calendarDays.map((item, index) => {
                  const dayAppointments = store.getAppointmentsForDate(item.date);
                  const isToday =
                    new Date().toDateString() === item.date.toDateString();

                  return (
                    <DayCell
                      key={`${item.isOtherMonth ? 'other-' : 'current-'}${item.day}-${index}`}
                      day={item.day}
                      isToday={isToday}
                      isOtherMonth={item.isOtherMonth}
                      appointments={dayAppointments}
                      onClick={() => {
                        store.setCurrentDate(item.date);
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
              <div className="min-w-full flex flex-col">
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
          <div className="flex flex-1 gap-4 xl:gap-6 overflow-hidden">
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
