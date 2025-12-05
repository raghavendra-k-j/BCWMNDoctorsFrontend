// // doctor.tsx - Doctor Calendar View Component
// import React from 'react';
// import { ChevronLeft, ChevronRight, CalendarDays, Loader2, X, Filter } from 'lucide-react';
// import { Observer } from 'mobx-react-lite';
// import { CalendarViewContext } from './store';
// import { AdminFixedMain } from '@/features/shared/components/admin-containers/admin-main';
// import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from '@/features/shared/components/admin-containers/admin-page-header-container';
// import { AdminPageCrumb } from '@/features/shared/components/admin-containers/admin-page-title';
// import { CreateButton } from '@/features/shared/components/button/create-button';
// import { SearchInput } from '@/ui/components/search-input';
// import { adminNewAppointmentRoute } from '@/features/shared/routes/admin-routes';
// import { ApptStatus } from "@/domain/appt/models/appt-status";
// import { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";
// import { MultipleSelectList, MultipleSelectListItem } from "@/ui/components/select-list";
// import { FilterButton } from "@/features/shared/components/button/filter-button";

// // Calendar-specific Appointment Status Filter Component
// function CalendarApptStatusFilter() {
//   const store = React.useContext(CalendarViewContext)!;
  
//   return (
//     <Observer>
//       {() => (
//         <MultipleSelectList<ApptStatus>
//           options={ApptStatus.list}
//           selectedOptionKeys={new Set(store.apptStatusFilterValues)}
//           onOptionsConfirmed={(keys) => {
//             const keyArray = Array.from(keys);
//             store.changeApptStatusFilter(keyArray.map(k => k.toString()));
//           }}
//           keyExtractor={(status) => status.value}
//           itemRenderer={(status, isSelected, toggle) => (
//             <MultipleSelectListItem
//               key={status.value}
//               label={status.label}
//               isSelected={isSelected}
//               onToggle={toggle}
//             />
//           )}
//           heading="Filter by Appointment Status"
//           trigger={
//             <FilterButton className="max-w-32 w-32">
//               <Observer>
//                 {() => {
//                   const selectedValues = store.apptStatusFilterValues;
//                   const selectedCount = selectedValues.length;
//                   let label: string;

//                   if (selectedCount === 0) {
//                     label = "All Statuses";
//                   } else if (selectedCount === 1) {
//                     const status = ApptStatus.fromValue(selectedValues[0]);
//                     label = status?.label || selectedValues[0];
//                   } else {
//                     label = `${selectedCount} selected`;
//                   }
//                   return <>{label}</>;
//                 }}
//               </Observer>
//             </FilterButton>
//           }
//         />
//       )}
//     </Observer>
//   );
// }

// // Calendar-specific Payment Status Filter Component
// function CalendarPaymentStatusFilter() {
//   const store = React.useContext(CalendarViewContext)!;
  
//   return (
//     <Observer>
//       {() => (
//         <MultipleSelectList<ApptPaymentStatus>
//           options={ApptPaymentStatus.list}
//           selectedOptionKeys={new Set(store.paymentStatusFilterValues)}
//           onOptionsConfirmed={(keys) => {
//             const keyArray = Array.from(keys);
//             store.changePaymentStatusFilter(keyArray.map(k => k.toString()));
//           }}
//           keyExtractor={(status) => status.value}
//           itemRenderer={(status, isSelected, toggle) => (
//             <MultipleSelectListItem
//               key={status.value}
//               label={status.label}
//               isSelected={isSelected}
//               onToggle={toggle}
//             />
//           )}
//           heading="Filter by Payment Status"
//           trigger={
//             <FilterButton className="max-w-32 w-32">
//               <Observer>
//                 {() => {
//                   const selectedValues = store.paymentStatusFilterValues;
//                   const selectedCount = selectedValues.length;
//                   let label: string;

//                   if (selectedCount === 0) {
//                     label = "All Payment";
//                   } else if (selectedCount === 1) {
//                     const status = ApptPaymentStatus.fromValue(selectedValues[0]);
//                     label = status?.label || selectedValues[0];
//                   } else {
//                     label = `${selectedCount} selected`;
//                   }

//                   return <>{label}</>;
//                 }}
//               </Observer>
//             </FilterButton>
//           }
//         />
//       )}
//     </Observer>
//   );
// }

// function DoctorHeader() {
//   const store = React.useContext(CalendarViewContext)!;

//   return (
//     <>
//       <AdminPageHeaderBar>
//         <AdminTitleGroup>
//           <AdminPageCrumb
//             title="My Appointments"
//             icon={CalendarDays}
//           />
//         </AdminTitleGroup>

//         <AdminActionsGroup className="flex-1 justify-end">
//           <SearchInput
//             className="w-full max-w-sm"
//             placeholder="Search appointment code"
//             onTextChanged={(text) => store.changeSearchQuery(text)}
//           />

//           {/* Doctor Filter - Hidden for doctors (they only see their own appointments) */}

//           {/* Appointment Status Filter */}
//           <CalendarApptStatusFilter />

//           {/* Payment Status Filter */}
//           <CalendarPaymentStatusFilter />

//           <CreateButton
//             onClick={() => store.navigate(adminNewAppointmentRoute)}
//             text="New Appointment"
//           />
//         </AdminActionsGroup>
//       </AdminPageHeaderBar>

//       {/* Error Display */}
//       <Observer>
//         {() => (
//           <>
//             {store.apptsListState.isError && (
//               <div className="mx-6 mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
//                 <strong>Error:</strong> {store.apptsListState.error?.message}
//               </div>
//             )}
//           </>
//         )}
//       </Observer>

//       {/* Active Filters Display */}
//       <Observer>
//         {() => (
//           <>
//             {store.hasSearchOrFilters && (
//               <div className="mx-0 mt-4 flex items-center gap-2 px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg mb-4">
//                 <Filter className="w-4 h-4 text-gray-500" />
//                 <span className="text-sm text-gray-600 font-medium">Active filters:</span>
//                 <div className="flex items-center gap-2 flex-wrap">
//                   {store.searchQuery && (
//                     <span className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-xs font-medium">
//                       Search: "{store.searchQuery}"
//                       <button
//                         type="button"
//                         aria-label="Clear search"
//                         onClick={() => store.changeSearchQuery('')}
//                         className="hover:text-indigo-900"
//                       >
//                         <X className="w-3 h-3" />
//                       </button>
//                     </span>
//                   )}
//                   {store.apptStatusFilter.length > 0 && (
//                     <span className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-xs font-medium">
//                       Status: {store.apptStatusFilter.map(s => s.label).join(', ')}
//                       <button
//                         type="button"
//                         aria-label="Clear status filter"
//                         onClick={() => store.changeApptStatusFilter([])}
//                         className="hover:text-indigo-900"
//                       >
//                         <X className="w-3 h-3" />
//                       </button>
//                     </span>
//                   )}
//                   {store.paymentStatusFilter.length > 0 && (
//                     <span className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-xs font-medium">
//                       Payment: {store.paymentStatusFilter.map(s => s.label).join(', ')}
//                       <button
//                         type="button"
//                         aria-label="Clear payment filter"
//                         onClick={() => store.changePaymentStatusFilter([])}
//                         className="hover:text-indigo-900"
//                       >
//                         <X className="w-3 h-3" />
//                       </button>
//                     </span>
//                   )}
//                 </div>
//               </div>
//             )}
//           </>
//         )}
//       </Observer>
//     </>
//   );
// }

// function CalendarControls() {
//   const store = React.useContext(CalendarViewContext)!;

//   return (
//     <Observer>
//       {() => (
//         <div className="w-full max-w-none bg-white rounded-lg border border-gray-200 p-6 mb-6">
//           <div className="flex items-center justify-between flex-wrap gap-4">
//             <h2 className="text-xl font-semibold text-gray-900">Calendar View</h2>

//             <div className="flex items-center gap-3 flex-wrap">
//               <div className="flex bg-gray-100 rounded-lg p-1">
//                 {(['Day', 'Week', 'Month'] as const).map((v) => (
//                   <button
//                     key={v}
//                     onClick={() => store.changeView(v.toLowerCase() as any)}
//                     className={`px-4 py-1.5 rounded transition-colors font-medium ${
//                       store.view === v.toLowerCase()
//                         ? 'bg-white text-indigo-600 shadow-sm'
//                         : 'text-gray-600 hover:text-gray-900'
//                     }`}
//                   >
//                     {v}
//                   </button>
//                 ))}
//               </div>

//               <div className="flex items-center gap-2">
//                 <button
//                   type="button"
//                   aria-label="Previous"
//                   onClick={() => store.navigateCalendar(-1)}
//                   className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
//                 >
//                   <ChevronLeft className="w-5 h-5 text-gray-600" />
//                 </button>
//                 <button
//                   onClick={() => store.setToday()}
//                   className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors font-medium text-gray-700"
//                 >
//                   Today
//                 </button>
//                 <button
//                   type="button"
//                   aria-label="Next"
//                   onClick={() => store.navigateCalendar(1)}
//                   className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
//                 >
//                   <ChevronRight className="w-5 h-5 text-gray-600" />
//                 </button>
//                 <span className="ml-2 font-semibold text-gray-900">
//                   {store.getDateRangeText()}
//                 </span>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </Observer>
//   );
// }

// function CalendarView() {
//   const store = React.useContext(CalendarViewContext)!;

//   return (
//     <Observer>
//       {() => (
//         <div className="w-full max-w-none">
//           {store.apptsListState.isLoading ? (
//             <div className="bg-white rounded-lg border border-gray-200 p-12 flex items-center justify-center">
//               <div className="text-center">
//                 <Loader2 className="w-12 h-12 animate-spin text-indigo-600 mx-auto mb-4" />
//                 <p className="text-gray-600">Loading appointments...</p>
//               </div>
//             </div>
//           ) : (
//             <>
//               {store.view === 'day' && <DayView />}
//               {store.view === 'week' && <WeekView />}
//               {store.view === 'month' && <MonthView />}
//             </>
//           )}
//         </div>
//       )}
//     </Observer>
//   );
// }

// function DayView() {
//   const store = React.useContext(CalendarViewContext)!;

//   const timeSlots: string[] = [
//     '08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
//     '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM','06:00 PM'
//   ];

//   return (
//     <div className="bg-white rounded-lg border border-gray-200 p-6 mt-6 max-h-[calc(100vh-250px)] overflow-y-auto scrollbar-thin">
//       <div className="space-y-2">
//         {timeSlots.map((time) => {
//           const slotAppointments = store.getAppointmentsForTimeSlot(store.currentDate, time);
          
//           return (
//             <div key={time} className="flex gap-4 min-h-16">
//               <div className="w-24 flex-shrink-0 text-sm text-gray-500 pt-2 font-medium">
//                 {time}
//               </div>
//               <div className="flex-1 border-l-2 border-gray-200 pl-4 py-2">
//                 {slotAppointments.map((apt) => (
//                   <div
//                     key={apt.id}
//                     onClick={() => store.navigateToAppointmentDetails(apt.id)}
//                     className={`${store.getStatusColor(apt.status)} bg-opacity-10 border rounded-lg px-4 py-3 mb-2 hover:bg-opacity-20 transition-colors cursor-pointer`}
//                   >
//                     <div className="flex items-center justify-between">
//                       <div>
//                         <div className="font-semibold text-gray-900">{apt.patientName}</div>
//                         <div className="text-sm text-gray-600 mt-1">
//                           {apt.code}
//                         </div>
//                         <div className="flex gap-2 mt-2">
//                           <span className={`text-xs px-2 py-1 rounded ${store.getStatusColor(apt.status)}`}>
//                             {apt.status}
//                           </span>
//                           <span className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-700">
//                             {apt.paymentStatus}
//                           </span>
//                         </div>
//                       </div>
//                       <div className="text-sm text-gray-600">
//                         {apt.startTime} - {apt.endTime}
//                       </div>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           );
//         })}
//       </div>
//     </div>
//   );
// }

// function WeekView() {
//   const store = React.useContext(CalendarViewContext)!;
//   const dayNames: string[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
//   const timeSlots: string[] = [
//     '08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
//     '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'
//   ];

//   return (
//     <Observer>
//       {() => {
//         const weekDays = store.getWeekDays();
        
//         return (
//           <div className="bg-white rounded-lg border border-gray-200 p-6 mt-6 max-h-[calc(100vh-250px)] overflow-y-auto scrollbar-thin">
//             <div className="min-w-max">
//               <div className="flex gap-2 mb-4 sticky top-0 bg-white z-10 pb-2">
//                 <div className="w-20 flex-shrink-0"></div>
//                 {weekDays.map((day, index) => {
//                   const isToday = new Date().toDateString() === day.toDateString();
//                   return (
//                     <div key={index} className="flex-1 min-w-32 text-center">
//                       <div className={`font-semibold ${isToday ? 'text-indigo-600' : 'text-gray-700'}`}>
//                         {dayNames[day.getDay()]}
//                       </div>
//                       <div className={`text-2xl mt-1 ${isToday ? 'text-indigo-600' : 'text-gray-500'}`}>
//                         {day.getDate()}
//                       </div>
//                     </div>
//                   );
//                 })}
//               </div>

//               {timeSlots.map((time) => (
//                 <div key={time} className="flex gap-2 mb-2">
//                   <div className="w-20 flex-shrink-0 text-sm text-gray-500 pt-2 font-medium">
//                     {time}
//                   </div>
//                   {weekDays.map((day, index) => {
//                     const slotAppointments = store.getAppointmentsForTimeSlot(day, time);
//                     return (
//                       <div key={index} className="flex-1 min-w-32 min-h-16 bg-gray-50 rounded-lg p-2 border border-gray-200">
//                         {slotAppointments.map((apt) => (
//                           <div
//                             key={apt.id}
//                             onClick={() => store.navigateToAppointmentDetails(apt.id)}
//                             className={`${store.getStatusColor(apt.status)} bg-opacity-10 border rounded px-2 py-1 text-xs hover:bg-opacity-20 transition-colors cursor-pointer mb-1`}
//                           >
//                             <div className="font-semibold text-gray-900 truncate">{apt.patientName}</div>
//                             <div className="text-gray-600 truncate">{apt.startTime}</div>
//                           </div>
//                         ))}
//                       </div>
//                     );
//                   })}
//                 </div>
//               ))}
//             </div>
//           </div>
//         );
//       }}
//     </Observer>
//   );
// }

// function MonthView() {
//   const store = React.useContext(CalendarViewContext)!;
//   const dayNames: string[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

//   return (
//     <Observer>
//       {() => {
//         const { daysInMonth, startingDayOfWeek } = store.getDaysInMonth();
//         const calendarDays: (number | null)[] = [];
        
//         for (let i = 0; i < startingDayOfWeek; i++) {
//           calendarDays.push(null);
//         }
//         for (let day = 1; day <= daysInMonth; day++) {
//           calendarDays.push(day);
//         }

//         return (
//           <div className="bg-white rounded-lg border border-gray-200 mt-6 overflow-hidden flex flex-col max-h-[calc(100vh-250px)]">
//             {/* Fixed Header */}
//             <div className="grid grid-cols-7 gap-4 px-6 py-4 bg-white border-b border-gray-200">
//               {dayNames.map((day) => (
//                 <div key={day} className="text-center text-gray-600 font-semibold">
//                   {day}
//                 </div>
//               ))}
//             </div>

//             {/* Scrollable Content */}
//             <div className="overflow-y-auto scrollbar-thin flex-1">
//               <div className="grid grid-cols-7 gap-4 p-6">
//               {calendarDays.map((day, index) => {
//                 if (!day) {
//                   return <div key={`empty-${index}`} className="aspect-square" />;
//                 }

//                 const dateObj = new Date(store.currentDate.getFullYear(), store.currentDate.getMonth(), day);
//                 const dayAppointments = store.getAppointmentsForDate(dateObj);
//                 const isToday = new Date().toDateString() === dateObj.toDateString();

//                 return (
//                   <div
//                     key={day}
//                     className={`aspect-square bg-gray-50 rounded-lg p-3 border-2 transition-all hover:border-indigo-300 cursor-pointer ${
//                       isToday ? 'border-indigo-600 bg-indigo-50' : 'border-gray-200'
//                     }`}
//                     onClick={() => {
//                       store.setCurrentDate(dateObj);
//                       store.changeView('day');
//                     }}
//                   >
//                     <div className={`text-sm font-semibold mb-2 ${isToday ? 'text-indigo-600' : 'text-gray-700'}`}>
//                       {day}
//                     </div>
//                     <div className="space-y-1 overflow-y-auto max-h-20 scrollbar-thin">
//                       {dayAppointments.slice(0, 3).map((apt) => (
//                         <div
//                           key={apt.id}
//                           onClick={(e) => {
//                             e.stopPropagation();
//                             store.navigateToAppointmentDetails(apt.id);
//                           }}
//                           className={`text-xs ${store.getStatusColor(apt.status)} bg-opacity-10 border rounded px-2 py-1 hover:bg-opacity-20 transition-colors`}
//                         >
//                           <div className="font-semibold text-gray-900 truncate">{apt.startTime}</div>
//                           <div className="text-gray-700 truncate">{apt.patientName}</div>
//                         </div>
//                       ))}
//                       {dayAppointments.length > 3 && (
//                         <div className="text-xs text-gray-500 font-medium">
//                           +{dayAppointments.length - 3} more
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 );
//               })}
//               </div>
//             </div>
//           </div>
//         );
//       }}
//     </Observer>
//   );
// }

// export default function DoctorCalendarView() {
//   return (
//     <AdminFixedMain>
//       <style>{`
//         .scrollbar-thin::-webkit-scrollbar {
//           width: 8px;
//           height: 8px;
//         }
        
//         .scrollbar-thin::-webkit-scrollbar-track {
//           background: #f1f5f9;
//           border-radius: 4px;
//         }
        
//         .scrollbar-thin::-webkit-scrollbar-thumb {
//           background: #94a3b8;
//           border-radius: 4px;
//         }
        
//         .scrollbar-thin::-webkit-scrollbar-thumb:hover {
//           background: #64748b;
//         }
//       `}</style>

//       <DoctorHeader />
//       <CalendarControls />
//       <CalendarView />
//     </AdminFixedMain>
//   );
// }
// doctor.tsx - Doctor Calendar View Component
import React, { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, CalendarDays, Loader2, X, Filter } from 'lucide-react';
import { Observer } from 'mobx-react-lite';
import { useNavigate } from 'react-router-dom';
import { CalendarViewContext, CalendarViewStore } from './store';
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
import { useSessionStore } from '@/features/session/context';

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

function DoctorHeader() {
  const store = React.useContext(CalendarViewContext)!;

  return (
    <>
      <AdminPageHeaderBar>
        <AdminTitleGroup>
          <AdminPageCrumb
            title="My Appointments"
            icon={CalendarDays}
          />
        </AdminTitleGroup>

        <AdminActionsGroup className="flex-1 justify-end">
          <SearchInput
            className="w-full max-w-sm"
            placeholder="Search appointment code"
            onTextChanged={(text) => store.changeSearchQuery(text)}
          />

          {/* Doctor Filter is automatically applied - no dropdown needed */}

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
              <div className="mx-6 mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                <strong>Error:</strong> {store.apptsListState.error?.message}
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
              <div className="mx-0 mt-4 flex items-center gap-2 px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg mb-4">
                <Filter className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-600 font-medium">Active filters:</span>
                <div className="flex items-center gap-2 flex-wrap">
                  {store.searchQuery && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-xs font-medium">
                      Search: "{store.searchQuery}"
                      <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => store.changeSearchQuery('')}
                        className="hover:text-indigo-900"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                  {store.apptStatusFilter.length > 0 && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-xs font-medium">
                      Status: {store.apptStatusFilter.map(s => s.label).join(', ')}
                      <button
                        type="button"
                        aria-label="Clear status filter"
                        onClick={() => store.changeApptStatusFilter([])}
                        className="hover:text-indigo-900"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  )}
                  {store.paymentStatusFilter.length > 0 && (
                    <span className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-100 text-indigo-700 rounded text-xs font-medium">
                      Payment: {store.paymentStatusFilter.map(s => s.label).join(', ')}
                      <button
                        type="button"
                        aria-label="Clear payment filter"
                        onClick={() => store.changePaymentStatusFilter([])}
                        className="hover:text-indigo-900"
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
        <div className="w-full max-w-none bg-white rounded-lg border border-gray-200 p-6 mb-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <h2 className="text-xl font-semibold text-gray-900">Calendar View</h2>

            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex bg-gray-100 rounded-lg p-1">
                {(['Day', 'Week', 'Month'] as const).map((v) => (
                  <button
                    key={v}
                    onClick={() => store.changeView(v.toLowerCase() as any)}
                    className={`px-4 py-1.5 rounded transition-colors font-medium ${
                      store.view === v.toLowerCase()
                        ? 'bg-white text-indigo-600 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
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
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <ChevronLeft className="w-5 h-5 text-gray-600" />
                </button>
                <button
                  onClick={() => store.setToday()}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors font-medium text-gray-700"
                >
                  Today
                </button>
                <button
                  type="button"
                  aria-label="Next"
                  onClick={() => store.navigateCalendar(1)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <ChevronRight className="w-5 h-5 text-gray-600" />
                </button>
                <span className="ml-2 font-semibold text-gray-900">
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
            <div className="bg-white rounded-lg border border-gray-200 p-12 flex items-center justify-center">
              <div className="text-center">
                <Loader2 className="w-12 h-12 animate-spin text-indigo-600 mx-auto mb-4" />
                <p className="text-gray-600">Loading appointments...</p>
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
    '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM','06:00 PM'
  ];

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 mt-6 max-h-[calc(100vh-250px)] overflow-y-auto scrollbar-thin">
      <div className="space-y-2">
        {timeSlots.map((time) => {
          const slotAppointments = store.getAppointmentsForTimeSlot(store.currentDate, time);
          
          return (
            <div key={time} className="flex gap-4 min-h-16">
              <div className="w-24 flex-shrink-0 text-sm text-gray-500 pt-2 font-medium">
                {time}
              </div>
              <div className="flex-1 border-l-2 border-gray-200 pl-4 py-2">
                {slotAppointments.map((apt) => (
                  <div
                    key={apt.id}
                    onClick={() => store.navigateToAppointmentDetails(apt.id)}
                    className={`${store.getStatusColor(apt.status)} bg-opacity-10 border rounded-lg px-4 py-3 mb-2 hover:bg-opacity-20 transition-colors cursor-pointer`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-gray-900">{apt.patientName}</div>
                        <div className="text-sm text-gray-600 mt-1">
                          {apt.code}
                        </div>
                        <div className="flex gap-2 mt-2">
                          <span className={`text-xs px-2 py-1 rounded ${store.getStatusColor(apt.status)}`}>
                            {apt.status}
                          </span>
                          <span className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-700">
                            {apt.paymentStatus}
                          </span>
                        </div>
                      </div>
                      <div className="text-sm text-gray-600">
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
          <div className="bg-white rounded-lg border border-gray-200 p-6 mt-6 max-h-[calc(100vh-250px)] overflow-y-auto scrollbar-thin">
            <div className="min-w-max">
              <div className="flex gap-2 mb-4 sticky top-0 bg-white z-10 pb-2">
                <div className="w-20 flex-shrink-0"></div>
                {weekDays.map((day, index) => {
                  const isToday = new Date().toDateString() === day.toDateString();
                  return (
                    <div key={index} className="flex-1 min-w-32 text-center">
                      <div className={`font-semibold ${isToday ? 'text-indigo-600' : 'text-gray-700'}`}>
                        {dayNames[day.getDay()]}
                      </div>
                      <div className={`text-2xl mt-1 ${isToday ? 'text-indigo-600' : 'text-gray-500'}`}>
                        {day.getDate()}
                      </div>
                    </div>
                  );
                })}
              </div>

              {timeSlots.map((time) => (
                <div key={time} className="flex gap-2 mb-2">
                  <div className="w-20 flex-shrink-0 text-sm text-gray-500 pt-2 font-medium">
                    {time}
                  </div>
                  {weekDays.map((day, index) => {
                    const slotAppointments = store.getAppointmentsForTimeSlot(day, time);
                    return (
                      <div key={index} className="flex-1 min-w-32 min-h-16 bg-gray-50 rounded-lg p-2 border border-gray-200">
                        {slotAppointments.map((apt) => (
                          <div
                            key={apt.id}
                            onClick={() => store.navigateToAppointmentDetails(apt.id)}
                            className={`${store.getStatusColor(apt.status)} bg-opacity-10 border rounded px-2 py-1 text-xs hover:bg-opacity-20 transition-colors cursor-pointer mb-1`}
                          >
                            <div className="font-semibold text-gray-900 truncate">{apt.patientName}</div>
                            <div className="text-gray-600 truncate">{apt.startTime}</div>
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
          <div className="bg-white rounded-lg border border-gray-200 mt-6 overflow-hidden flex flex-col max-h-[calc(100vh-250px)]">
            {/* Fixed Header */}
            <div className="grid grid-cols-7 gap-4 px-6 py-4 bg-white border-b border-gray-200">
              {dayNames.map((day) => (
                <div key={day} className="text-center text-gray-600 font-semibold">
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
                    className={`aspect-square bg-gray-50 rounded-lg p-3 border-2 transition-all hover:border-indigo-300 cursor-pointer ${
                      isToday ? 'border-indigo-600 bg-indigo-50' : 'border-gray-200'
                    }`}
                    onClick={() => {
                      store.setCurrentDate(dateObj);
                      store.changeView('day');
                    }}
                  >
                    <div className={`text-sm font-semibold mb-2 ${isToday ? 'text-indigo-600' : 'text-gray-700'}`}>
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
                          <div className="font-semibold text-gray-900 truncate">{apt.startTime}</div>
                          <div className="text-gray-700 truncate">{apt.patientName}</div>
                        </div>
                      ))}
                      {dayAppointments.length > 3 && (
                        <div className="text-xs text-gray-500 font-medium">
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

export default function DoctorCalendarView() {
  const storeRef = useRef<CalendarViewStore | null>(null);
  const navigate = useNavigate();
  const sessionStore = useSessionStore();
  
  // Initialize store with session store
  if (!storeRef.current) {
    storeRef.current = new CalendarViewStore(navigate, sessionStore);
  }
  const store = storeRef.current;

  // Load appointments on mount
  useEffect(() => {
    if (store.apptsListState.isInit) {
      store.loadAppts();
    }
  }, [store]);

  return (
    <CalendarViewContext.Provider value={store}>
      <AdminFixedMain>
        <style>{`
          .scrollbar-thin::-webkit-scrollbar {
            width: 8px;
            height: 8px;
          }
          
          .scrollbar-thin::-webkit-scrollbar-track {
            background: #f1f5f9;
            border-radius: 4px;
          }
          
          .scrollbar-thin::-webkit-scrollbar-thumb {
            background: #94a3b8;
            border-radius: 4px;
          }
          
          .scrollbar-thin::-webkit-scrollbar-thumb:hover {
            background: #64748b;
          }
        `}</style>

        <DoctorHeader />
        <CalendarControls />
        <CalendarView />
      </AdminFixedMain>
    </CalendarViewContext.Provider>
  );
}