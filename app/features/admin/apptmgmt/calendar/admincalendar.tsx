// admin.tsx - Admin Calendar View Component with Styled Doctor Filter
import React from 'react';
import { ChevronLeft, ChevronRight, CalendarDays, Loader2, X, Filter } from 'lucide-react';
import { Observer } from 'mobx-react-lite';
import { CalendarViewContext } from './store';
import { AdminFixedMain } from '@/features/shared/components/admin-containers/admin-main';
import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from '@/features/shared/components/admin-containers/admin-page-header-container';
import { AdminPageCrumb } from '@/features/shared/components/admin-containers/admin-page-title';
import { CreateButton } from '@/features/shared/components/button/create-button';
import { SearchInput } from '@/ui/components/search-input';
import { adminNewAppointmentRoute } from '@/features/shared/routes/admin-routes';
import { ApptStatus } from "@/domain/appt/models/appt-status";
import { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";
import { MultipleSelectList, MultipleSelectListItem } from "@/ui/components/select-list";
import { FilterButton } from "@/features/shared/components/button/filter-button";
import { AdminFixedContainer, AdminScrollableContainer } from '@/features/shared/components/admin-containers/admin-scrollable-container';
import { CALENDAR_COLORS } from './colors';

//new latest changes
// Styled Doctor Filter Component matching the status filter design
function CalendarDoctorFilter() {
  const store = React.useContext(CalendarViewContext)!;
  const [isOpen, setIsOpen] = React.useState(false);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  return (
    <Observer>
      {() => {
        const selectedDoctor = store.doctors.find(d => d.id === store.doctorFilter);
        const displayLabel = selectedDoctor ? selectedDoctor.name : 'All Doctors';

        return (
          <div className="relative" ref={dropdownRef}>
            {/* Trigger Button */}
            <FilterButton
              className="max-w-40 w-40"
              onClick={() => setIsOpen(!isOpen)}
            >
              {displayLabel}
            </FilterButton>

            {/* Dropdown Menu */}
            {isOpen && (
              <div className={`absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border z-50 ${CALENDAR_COLORS.grid.dayBorder}`}>
                <div className="p-4">
                  <h3 className={`text-sm font-semibold mb-3 ${CALENDAR_COLORS.controls.sectionTitle}`}>
                    Filter by Doctor
                  </h3>
                  <div className="space-y-2 max-h-80 overflow-y-auto">
                    {/* All Doctors Option */}
                    <label className={`flex items-center space-x-3 p-2 rounded cursor-pointer ${CALENDAR_COLORS.grid.dayHover}`}>
                      <input
                        type="radio"
                        name="doctor-filter"
                        checked={!store.doctorFilter}
                        onChange={() => {
                          store.changeDoctorFilter(null);
                          setIsOpen(false);
                        }}
                        className={`w-4 h-4 ${CALENDAR_COLORS.form.radio}`}
                      />
                      <span className={`text-sm flex-1 ${CALENDAR_COLORS.grid.dayText}`}>All Doctors</span>
                    </label>

                    {/* Individual Doctor Options */}
                    {store.doctors.map((doctor) => (
                      <label
                        key={doctor.id}
                        className={`flex items-center space-x-3 p-2 rounded cursor-pointer ${CALENDAR_COLORS.grid.dayHover}`}
                      >
                        <input
                          type="radio"
                          name="doctor-filter"
                          checked={store.doctorFilter === doctor.id}
                          onChange={() => {
                            store.changeDoctorFilter(doctor.id);
                            setIsOpen(false);
                          }}
                          className={`w-4 h-4 ${CALENDAR_COLORS.form.radio}`}
                        />
                        <span className={`text-sm flex-1 ${CALENDAR_COLORS.grid.dayText}`}>{doctor.name}</span>
                      </label>
                    ))}
                  </div>

                  {/* Footer with Confirm/Cancel buttons */}
                  <div className={`flex gap-2 mt-4 pt-3 border-t ${CALENDAR_COLORS.grid.dayBorder}`}>
                    <button
                      onClick={() => setIsOpen(false)}
                      className={`flex-1 px-3 py-2 text-sm font-medium border rounded-lg ${CALENDAR_COLORS.controls.todayButton}`}
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => setIsOpen(false)}
                      className={`flex-1 px-3 py-2 text-sm font-medium rounded-lg ${CALENDAR_COLORS.primary.action}`}
                    >
                      Confirm
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      }}
    </Observer>
  );
}

// Calendar-specific Appointment Status Filter Component
function CalendarApptStatusFilter() {
  const store = React.useContext(CalendarViewContext)!;

  return (
    <Observer>
      {() => (
        <MultipleSelectList<ApptStatus>
          options={ApptStatus.list}
          selectedOptionKeys={new Set(store.apptStatusFilterValues)}
          onOptionsConfirmed={(keys) => {
            const keyArray = Array.from(keys);
            store.changeApptStatusFilter(keyArray.map(k => k.toString()));
          }}
          keyExtractor={(status) => status.value}
          itemRenderer={(status, isSelected, toggle) => (
            <MultipleSelectListItem
              key={status.value}
              label={status.label}
              isSelected={isSelected}
              onToggle={toggle}
            />
          )}
          heading="Filter by Appointment Status"
          trigger={
            <FilterButton className="max-w-32 w-32">
              <Observer>
                {() => {
                  const selectedValues = store.apptStatusFilterValues;
                  const selectedCount = selectedValues.length;
                  let label: string;

                  if (selectedCount === 0) {
                    label = "All Statuses";
                  } else if (selectedCount === 1) {
                    const status = ApptStatus.fromValue(selectedValues[0]);
                    label = status?.label || selectedValues[0];
                  } else {
                    label = `${selectedCount} selected`;
                  }
                  return <>{label}</>;
                }}
              </Observer>
            </FilterButton>
          }
        />
      )}
    </Observer>
  );
}

// Calendar-specific Payment Status Filter Component
function CalendarPaymentStatusFilter() {
  const store = React.useContext(CalendarViewContext)!;

  return (
    <Observer>
      {() => (
        <MultipleSelectList<ApptPaymentStatus>
          options={ApptPaymentStatus.list}
          selectedOptionKeys={new Set(store.paymentStatusFilterValues)}
          onOptionsConfirmed={(keys) => {
            const keyArray = Array.from(keys);
            store.changePaymentStatusFilter(keyArray.map(k => k.toString()));
          }}
          keyExtractor={(status) => status.value}
          itemRenderer={(status, isSelected, toggle) => (
            <MultipleSelectListItem
              key={status.value}
              label={status.label}
              isSelected={isSelected}
              onToggle={toggle}
            />
          )}
          heading="Filter by Payment Status"
          trigger={
            <FilterButton className="max-w-32 w-32">
              <Observer>
                {() => {
                  const selectedValues = store.paymentStatusFilterValues;
                  const selectedCount = selectedValues.length;
                  let label: string;

                  if (selectedCount === 0) {
                    label = "All Payment";
                  } else if (selectedCount === 1) {
                    const status = ApptPaymentStatus.fromValue(selectedValues[0]);
                    label = status?.label || selectedValues[0];
                  } else {
                    label = `${selectedCount} selected`;
                  }

                  return <>{label}</>;
                }}
              </Observer>
            </FilterButton>
          }
        />
      )}
    </Observer>
  );
}

function AdminHeader() {
  const store = React.useContext(CalendarViewContext)!;

  return (
    <>
      <AdminPageHeaderBar>
        <AdminTitleGroup>
          <AdminPageCrumb
            title="All Appointments"
            icon={CalendarDays}
          />
        </AdminTitleGroup>

        <AdminActionsGroup className="flex-1 justify-end">
          <SearchInput
            className="w-full max-w-sm"
            placeholder="Search appointment code"
            onTextChanged={(text) => store.changeSearchQuery(text)}
          />

          {/* Styled Doctor Filter - matches status filter design */}
          <CalendarDoctorFilter />

          {/* Appointment Status Filter */}
          <CalendarApptStatusFilter />

          {/* Payment Status Filter */}
          <CalendarPaymentStatusFilter />

          <CreateButton
            onClick={() => store.navigate(adminNewAppointmentRoute)}
            text="New Appointment"
          />
        </AdminActionsGroup>
      </AdminPageHeaderBar>

      {/* Error Display */}
      <Observer>
        {() => (
          <>
            {store.apptsListState.isError && (
              <div className={`mx-6 mt-4 border px-4 py-4 rounded-lg shadow-sm ${CALENDAR_COLORS.error.banner}`}>
                <div className="flex items-start gap-3">
                  <div className="flex-1">
                    <div className={`font-bold ${CALENDAR_COLORS.error.title}`}>Error: {store.apptsListState.error?.message}</div>
                    {store.apptsListState.error?.description && (
                      <div className={`mt-1 text-sm ${CALENDAR_COLORS.error.description}`}>{store.apptsListState.error.description}</div>
                    )}
                  </div>
                  <button
                    onClick={() => store.loadAppts()}
                    className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${CALENDAR_COLORS.error.retryButton}`}
                  >
                    Retry
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </Observer>

      {/* Active Filters Display */}
      <Observer>
        {() => (
          <>
            {store.hasSearchOrFilters && (
              <div className={`mx-0 mt-4 flex items-center gap-2 px-4 py-3 border rounded-lg mb-4 ${CALENDAR_COLORS.filter.activeBar}`}>
                <Filter className={`w-4 h-4 ${CALENDAR_COLORS.filter.icon}`} />
                <span className={`text-sm font-medium ${CALENDAR_COLORS.filter.activeLabel}`}>Active filters:</span>
                <div className="flex items-center gap-2 flex-wrap">
                  {store.searchQuery && (
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${CALENDAR_COLORS.filter.badge}`}>
                      Search: "{store.searchQuery}"
                      <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => store.changeSearchQuery('')}
                        className={CALENDAR_COLORS.filter.badgeClose}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                  {store.doctorFilter && (
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${CALENDAR_COLORS.filter.badge}`}>
                      Doctor: {store.doctors.find(d => d.id === store.doctorFilter)?.name}
                      <button
                        type="button"
                        aria-label="Clear doctor filter"
                        onClick={() => store.changeDoctorFilter(null)}
                        className={CALENDAR_COLORS.filter.badgeClose}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                  {store.apptStatusFilter.length > 0 && (
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${CALENDAR_COLORS.filter.badge}`}>
                      Status: {store.apptStatusFilter.map(s => s.label).join(', ')}
                      <button
                        type="button"
                        aria-label="Clear status filter"
                        onClick={() => store.changeApptStatusFilter([])}
                        className={CALENDAR_COLORS.filter.badgeClose}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                  {store.paymentStatusFilter.length > 0 && (
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${CALENDAR_COLORS.filter.badge}`}>
                      Payment: {store.paymentStatusFilter.map(s => s.label).join(', ')}
                      <button
                        type="button"
                        aria-label="Clear payment filter"
                        onClick={() => store.changePaymentStatusFilter([])}
                        className={CALENDAR_COLORS.filter.badgeClose}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </Observer>
    </>
  );
}

function CalendarControls() {
  const store = React.useContext(CalendarViewContext)!;

  return (
    <Observer>
      {() => (
        <div className={`w-full max-w-none bg-white rounded-lg border p-6 mb-6 ${CALENDAR_COLORS.controls.container}`}>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <h2 className={`text-xl font-semibold ${CALENDAR_COLORS.controls.sectionTitle}`}>Calendar View</h2>

            <div className="flex items-center gap-3 flex-wrap">
              <div className={`flex rounded-lg p-1 ${CALENDAR_COLORS.controls.viewToggleContainer}`}>
                {(['Day', 'Week', 'Month'] as const).map((v) => (
                  <button
                    key={v}
                    onClick={() => store.changeView(v.toLowerCase() as any)}
                    className={`px-4 py-1.5 rounded transition-colors font-medium ${store.view === v.toLowerCase()
                      ? CALENDAR_COLORS.controls.viewToggleActive
                      : CALENDAR_COLORS.controls.viewToggleInactive
                      }`}
                  >
                    {v}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous"
                  onClick={() => store.navigateCalendar(-1)}
                  className={`p-2 rounded-lg transition-colors ${CALENDAR_COLORS.controls.navButtonHover}`}
                >
                  <ChevronLeft className={`w-5 h-5 ${CALENDAR_COLORS.controls.navIcon}`} />
                </button>
                <button
                  onClick={() => store.setToday()}
                  className={`px-4 py-2 rounded-lg transition-colors font-medium ${CALENDAR_COLORS.controls.todayButton}`}
                >
                  Today
                </button>
                <button
                  type="button"
                  aria-label="Next"
                  onClick={() => store.navigateCalendar(1)}
                  className={`p-2 rounded-lg transition-colors ${CALENDAR_COLORS.controls.navButtonHover}`}
                >
                  <ChevronRight className={`w-5 h-5 ${CALENDAR_COLORS.controls.navIcon}`} />
                </button>
                <span className={`ml-2 font-semibold ${CALENDAR_COLORS.controls.dateRangeText}`}>
                  {store.getDateRangeText()}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </Observer>
  );
}

function CalendarView() {
  const store = React.useContext(CalendarViewContext)!;

  return (
    <Observer>
      {() => (
        <div className="w-full max-w-none">
          {store.apptsListState.isLoading ? (
            <div className={`bg-white rounded-lg border p-12 flex items-center justify-center ${CALENDAR_COLORS.grid.container}`}>
              <div className="text-center">
                <Loader2 className={`w-12 h-12 animate-spin mx-auto mb-4 ${CALENDAR_COLORS.state.loadingSpinner}`} />
                <p className={CALENDAR_COLORS.state.loadingText}>Loading appointments...</p>
              </div>
            </div>
          ) : store.apptsListState.isError ? (
            <div className={`bg-white rounded-lg border p-12 flex items-center justify-center ${CALENDAR_COLORS.grid.container}`}>
              <div className="text-center">
                <div className={`p-3 rounded-full w-fit mx-auto mb-4 ${CALENDAR_COLORS.error.fullPageIcon}`}>
                  <X className="w-8 h-8" />
                </div>
                <h3 className={`text-lg font-semibold mb-1 ${CALENDAR_COLORS.state.emptyTitle}`}>Failed to load appointments</h3>
                <p className={`mb-4 ${CALENDAR_COLORS.state.emptyText}`}>{store.apptsListState.error?.message}</p>
                <button
                  onClick={() => store.loadAppts()}
                  className={`px-4 py-2 rounded-lg transition-colors font-medium ${CALENDAR_COLORS.primary.action}`}
                >
                  Try Again
                </button>
              </div>
            </div>
          ) : store.appointments.length === 0 ? (
            <div className={`bg-white rounded-lg border p-12 flex items-center justify-center ${CALENDAR_COLORS.grid.container}`}>
              <div className="text-center">
                <CalendarDays className={`w-12 h-12 mx-auto mb-4 ${CALENDAR_COLORS.state.emptyIcon}`} />
                <h3 className={`text-lg font-semibold mb-1 ${CALENDAR_COLORS.state.emptyTitle}`}>No appointments found</h3>
                <p className={CALENDAR_COLORS.state.emptyText}>There are no appointments for the selected period or filters.</p>
              </div>
            </div>
          ) : (
            <>
              {store.view === 'day' && <DayView />}
              {store.view === 'week' && <WeekView />}
              {store.view === 'month' && <MonthView />}
            </>
          )}
        </div>
      )}
    </Observer>
  );
}

function DayView() {
  const store = React.useContext(CalendarViewContext)!;

  const timeSlots: string[] = [
    '08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
    '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM', '06:00 PM'
  ];

  return (
    <div className={`bg-white rounded-lg border p-6 mt-6 max-h-[calc(100vh-250px)] overflow-y-auto scrollbar-thin ${CALENDAR_COLORS.grid.container}`}>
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
                  <div
                    key={apt.id}
                    onClick={() => store.navigateToAppointmentDetails(apt.id)}
                    className={`${store.getStatusColor(apt.status)} bg-opacity-10 border rounded-lg px-4 py-3 mb-2 hover:bg-opacity-20 transition-colors cursor-pointer`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className={`font-semibold ${CALENDAR_COLORS.grid.appointmentText}`}>{apt.patientName}</div>
                        <div className={`text-sm mt-1 ${CALENDAR_COLORS.grid.appointmentSubtext}`}>
                          {apt.doctorName} • {apt.code}
                        </div>
                        <div className="flex gap-2 mt-2">
                          <span className={`text-xs px-2 py-1 rounded ${store.getStatusColor(apt.status)}`}>
                            {apt.status}
                          </span>
                          <span className={`text-xs px-2 py-1 rounded ${CALENDAR_COLORS.controls.toggleBg} ${CALENDAR_COLORS.controls.toggleInactive}`}>
                            {apt.paymentStatus}
                          </span>
                        </div>
                      </div>
                      <div className={`text-sm ${CALENDAR_COLORS.grid.appointmentSubtext}`}>
                        {apt.startTime} - {apt.endTime}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function WeekView() {
  const store = React.useContext(CalendarViewContext)!;
  const dayNames: string[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const timeSlots: string[] = [
    '08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
    '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'
  ];

  return (
    <Observer>
      {() => {
        const weekDays = store.getWeekDays();

        return (
          <div className={`bg-white rounded-lg border p-6 mt-6 max-h-[calc(100vh-250px)] overflow-y-auto scrollbar-thin ${CALENDAR_COLORS.grid.container}`}>
            <div className="min-w-max">
              <div className="flex gap-2 mb-4 sticky top-0 bg-white z-10 pb-2">
                <div className="w-20 flex-shrink-0"></div>
                {weekDays.map((day, index) => {
                  const isToday = new Date().toDateString() === day.toDateString();
                  return (
                    <div key={index} className="flex-1 min-w-32 text-center">
                      <div className={`font-semibold ${isToday ? CALENDAR_COLORS.grid.todayText : CALENDAR_COLORS.grid.headerText}`}>
                        {dayNames[day.getDay()]}
                      </div>
                      <div className={`text-2xl mt-1 ${isToday ? CALENDAR_COLORS.grid.todayText : CALENDAR_COLORS.grid.headerText}`}>
                        {day.getDate()}
                      </div>
                    </div>
                  );
                })}
              </div>

              {timeSlots.map((time) => (
                <div key={time} className="flex gap-2 mb-2">
                  <div className={`w-20 flex-shrink-0 text-sm pt-2 font-medium ${CALENDAR_COLORS.grid.timeSlotText}`}>
                    {time}
                  </div>
                  {weekDays.map((day, index) => {
                    const slotAppointments = store.getAppointmentsForTimeSlot(day, time);
                    return (
                      <div key={index} className={`flex-1 min-w-32 min-h-16 rounded-lg p-2 border ${CALENDAR_COLORS.grid.dayBg} ${CALENDAR_COLORS.grid.dayBorder}`}>
                        {slotAppointments.map((apt) => (
                          <div
                            key={apt.id}
                            onClick={() => store.navigateToAppointmentDetails(apt.id)}
                            className={`${store.getStatusColor(apt.status)} bg-opacity-10 border rounded px-2 py-1 text-xs hover:bg-opacity-20 transition-colors cursor-pointer mb-1`}
                          >
                            <div className={`font-semibold truncate ${CALENDAR_COLORS.grid.appointmentText}`}>{apt.patientName}</div>
                            <div className={`truncate ${CALENDAR_COLORS.grid.appointmentSubtext}`}>{apt.startTime}</div>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        );
      }}
    </Observer>
  );
}

function MonthView() {
  const store = React.useContext(CalendarViewContext)!;
  const dayNames: string[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <Observer>
      {() => {
        const { daysInMonth, startingDayOfWeek } = store.getDaysInMonth();
        const calendarDays: (number | null)[] = [];

        for (let i = 0; i < startingDayOfWeek; i++) {
          calendarDays.push(null);
        }
        for (let day = 1; day <= daysInMonth; day++) {
          calendarDays.push(day);
        }

        return (
          <div className={`bg-white rounded-lg border mt-6 overflow-hidden flex flex-col max-h-[calc(100vh-250px)] ${CALENDAR_COLORS.grid.container}`}>
            {/* Fixed Header */}
            <div className="grid grid-cols-7 gap-4 px-6 py-4 bg-white border-b border-gray-200">
              {dayNames.map((day) => (
                <div key={day} className={`text-center font-semibold ${CALENDAR_COLORS.grid.headerText}`}>
                  {day}
                </div>
              ))}
            </div>

            {/* Scrollable Content */}
            <div className="overflow-y-auto scrollbar-thin flex-1">
              <div className="grid grid-cols-7 gap-4 p-6">
                {calendarDays.map((day, index) => {
                  if (!day) {
                    return <div key={`empty-${index}`} className="aspect-square" />;
                  }

                  const dateObj = new Date(store.currentDate.getFullYear(), store.currentDate.getMonth(), day);
                  const dayAppointments = store.getAppointmentsForDate(dateObj);
                  const isToday = new Date().toDateString() === dateObj.toDateString();

                  return (
                    <div
                      key={day}
                      className={`aspect-square rounded-lg p-3 border-2 transition-all cursor-pointer ${CALENDAR_COLORS.grid.dayBg} ${CALENDAR_COLORS.grid.dayHover} ${isToday ? CALENDAR_COLORS.grid.todayBorder + ' ' + CALENDAR_COLORS.grid.todayBg : CALENDAR_COLORS.grid.dayBorder
                        }`}
                      onClick={() => {
                        store.setCurrentDate(dateObj);
                        store.changeView('day');
                      }}
                    >
                      <div className={`text-sm font-semibold mb-2 ${isToday ? CALENDAR_COLORS.grid.todayText : CALENDAR_COLORS.grid.dayText}`}>
                        {day}
                      </div>
                      <div className="space-y-1 overflow-y-auto max-h-20 scrollbar-thin">
                        {dayAppointments.slice(0, 3).map((apt) => (
                          <div
                            key={apt.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              store.navigateToAppointmentDetails(apt.id);
                            }}
                            className={`text-xs ${store.getStatusColor(apt.status)} bg-opacity-10 border rounded px-2 py-1 hover:bg-opacity-20 transition-colors`}
                          >
                            <div className={`font-semibold truncate ${CALENDAR_COLORS.grid.appointmentText}`}>{apt.startTime}</div>
                            <div className={`truncate ${CALENDAR_COLORS.grid.appointmentSubtext}`}>{apt.patientName}</div>
                          </div>
                        ))}
                        {dayAppointments.length > 3 && (
                          <div className={`text-xs font-medium ${CALENDAR_COLORS.grid.moreText}`}>
                            +{dayAppointments.length - 3} more
                          </div>
                        )}
                      </div>
                    </div>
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

export default function AdminCalendarView() {
  return (
    <AdminFixedMain>
      <AdminHeader />
      <AdminScrollableContainer className="p-6">
        <CalendarControls />
        <CalendarView />
      </AdminScrollableContainer>
    </AdminFixedMain>
  );
}