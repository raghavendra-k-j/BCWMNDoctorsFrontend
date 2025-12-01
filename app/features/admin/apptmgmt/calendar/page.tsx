// import React, { useState, useEffect } from 'react';
// import { ChevronLeft, ChevronRight, Plus, CalendarDays, Search, Filter, Loader2 } from 'lucide-react';

// const AppointmentCalendar = () => {
//   const [currentDate, setCurrentDate] = useState(new Date());
//   const [view, setView] = useState('month');
//   const [searchQuery, setSearchQuery] = useState('');
//   const [statusFilter, setStatusFilter] = useState('all');
//   const [paymentStatusFilter, setPaymentStatusFilter] = useState('all');
//   const [doctorFilter, setDoctorFilter] = useState('all');
//   const [appointments, setAppointments] = useState([]);
//   const [doctors, setDoctors] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);

//   // Fetch appointments from API
//   useEffect(() => {
//     fetchAppointments();
//   }, []);

//   const fetchAppointments = async () => {
//     setLoading(true);
//     setError(null);
//     try {
//       const response = await fetch('http://45.194.46.34:20040/dev/api/v2/appointments/query', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           pageNumber: 0,
//           pageSize: 1000 // Fetch all appointments
//         })
//       });

//       if (!response.ok) {
//         throw new Error('Failed to fetch appointments');
//       }

//       const data = await response.json();
      
//       // Transform API data to match component structure
//       const transformedAppointments = data.content.map(apt => {
//         const startDate = new Date(apt.slotStartsAt);
//         const endDate = new Date(apt.slotEndsAt);
        
//         return {
//           id: apt.apptId,
//           code: apt.apptCode,
//           date: startDate,
//           startTime: startDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
//           endTime: endDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
//           patientName: apt.patientName,
//           doctorName: `Dr. ${apt.doctorFirstName} ${apt.doctorLastName}`,
//           doctorId: apt.doctorId,
//           status: apt.status,
//           paymentStatus: apt.paymentStatus,
//           uid: apt.apptUid
//         };
//       });

//       setAppointments(transformedAppointments);
      
//       // Extract unique doctors
//       const uniqueDoctors = Array.from(
//         new Map(
//           transformedAppointments.map(apt => [apt.doctorId, apt.doctorName])
//         ).entries()
//       ).map(([id, name]) => ({ id, name }));
      
//       setDoctors(uniqueDoctors);
//     } catch (err) {
//       setError(err.message);
//       console.error('Error fetching appointments:', err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   const timeSlots = [
//     '08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
//     '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'
//   ];

//   const getStatusColor = (status) => {
//     const colors = {
//       'CONFIRMED': 'bg-blue-600 border-blue-500 text-blue-100',
//       'Confirmed': 'bg-blue-600 border-blue-500 text-blue-100',
//       'SCHEDULED': 'bg-purple-600 border-purple-500 text-purple-100',
//       'Scheduled': 'bg-purple-600 border-purple-500 text-purple-100',
//       'COMPLETED': 'bg-green-600 border-green-500 text-green-100',
//       'Completed': 'bg-green-600 border-green-500 text-green-100',
//       'CANCELLED': 'bg-red-600 border-red-500 text-red-100',
//       'Cancelled': 'bg-red-600 border-red-500 text-red-100',
//       //  'DRAFT': 'bg-purple-600 border-purple-500 text-purple-100',
//               // 'Draft': 'bg-purple-600 border-purple-500 text-purple-100',
//       'DRAFT': 'bg-yellow-600 border-yellow-500 text-yellow-100',
//       'Draft': 'bg-yellow-600 border-yellow-500 text-yellow-100'
//     };
//     return colors[status] || 'bg-gray-600 border-gray-500 text-gray-100';
//   };

//   const filterAppointments = (apts) => {
//     return apts.filter(apt => {
//       const matchesSearch = searchQuery === '' || 
//         apt.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
//         apt.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
//         apt.doctorName.toLowerCase().includes(searchQuery.toLowerCase());
      
//       const matchesStatus = statusFilter === 'all' || apt.status === statusFilter;
//       const matchesPayment = paymentStatusFilter === 'all' || apt.paymentStatus === paymentStatusFilter;
//       const matchesDoctor = doctorFilter === 'all' || apt.doctorId === doctorFilter;
      
//       return matchesSearch && matchesStatus && matchesPayment && matchesDoctor;
//     });
//   };

//   const getDaysInMonth = (date) => {
//     const year = date.getFullYear();
//     const month = date.getMonth();
//     const firstDay = new Date(year, month, 1);
//     const lastDay = new Date(year, month + 1, 0);
//     const daysInMonth = lastDay.getDate();
//     const startingDayOfWeek = firstDay.getDay();
    
//     return { daysInMonth, startingDayOfWeek };
//   };

//   const getWeekDays = (date) => {
//     const day = date.getDay();
//     const startOfWeek = new Date(date);
//     startOfWeek.setDate(date.getDate() - day);
    
//     const weekDays = [];
//     for (let i = 0; i < 7; i++) {
//       const weekDay = new Date(startOfWeek);
//       weekDay.setDate(startOfWeek.getDate() + i);
//       weekDays.push(weekDay);
//     }
//     return weekDays;
//   };

//   const getAppointmentsForDate = (date) => {
//     const filtered = filterAppointments(appointments);
//     return filtered.filter(apt => 
//       apt.date.getDate() === date.getDate() &&
//       apt.date.getMonth() === date.getMonth() &&
//       apt.date.getFullYear() === date.getFullYear()
//     );
//   };

//   const getAppointmentsForTimeSlot = (date, timeSlot) => {
//     const filtered = filterAppointments(appointments);
//     return filtered.filter(apt => {
//       const aptDate = apt.date;
//       return aptDate.getDate() === date.getDate() &&
//         aptDate.getMonth() === date.getMonth() &&
//         aptDate.getFullYear() === date.getFullYear() &&
//         apt.startTime.startsWith(timeSlot.split(':')[0]);
//     });
//   };

//   const navigate = (direction) => {
//     if (view === 'day') {
//       const newDate = new Date(currentDate);
//       newDate.setDate(currentDate.getDate() + direction);
//       setCurrentDate(newDate);
//     } else if (view === 'week') {
//       const newDate = new Date(currentDate);
//       newDate.setDate(currentDate.getDate() + (direction * 7));
//       setCurrentDate(newDate);
//     } else {
//       setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + direction, 1));
//     }
//   };

//   const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
//   const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

//   const getDateRangeText = () => {
//     if (view === 'day') {
//       return currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
//     } else if (view === 'week') {
//       const weekDays = getWeekDays(currentDate);
//       const start = weekDays[0];
//       const end = weekDays[6];
//       return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
//     } else {
//       return `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
//     }
//   };

//   // Render Day View
//   const renderDayView = () => {
//     return (
//       <div className="bg-white rounded-lg border border-gray-200 p-6 max-h-[calc(100vh-400px)] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100">
//         <div className="space-y-2">
//           {timeSlots.map((time) => {
//             const slotAppointments = getAppointmentsForTimeSlot(currentDate, time);
            
//             return (
//               <div key={time} className="flex gap-4 min-h-16">
//                 <div className="w-24 flex-shrink-0 text-sm text-gray-500 pt-2 font-medium">
//                   {time}
//                 </div>
//                 <div className="flex-1 border-l-2 border-gray-200 pl-4 py-2">
//                   {slotAppointments.map((apt) => (
//                     <div
//                       key={apt.id}
//                       className={`${getStatusColor(apt.status)} bg-opacity-10 border rounded-lg px-4 py-3 mb-2 hover:bg-opacity-20 transition-colors cursor-pointer`}
//                     >
//                       <div className="flex items-center justify-between">
//                         <div>
//                           <div className="font-semibold text-gray-900">{apt.patientName}</div>
//                           <div className="text-sm text-gray-600 mt-1">
//                             {apt.doctorName} • {apt.code}
//                           </div>
//                           <div className="flex gap-2 mt-2">
//                             <span className={`text-xs px-2 py-1 rounded ${getStatusColor(apt.status)}`}>
//                               {apt.status}
//                             </span>
//                             <span className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-700">
//                               {apt.paymentStatus}
//                             </span>
//                           </div>
//                         </div>
//                         <div className="text-sm text-gray-600">
//                           {apt.startTime} - {apt.endTime}
//                         </div>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             );
//           })}
//         </div>
//       </div>
//     );
//   };

//   // Render Week View
//   const renderWeekView = () => {
//     const weekDays = getWeekDays(currentDate);
    
//     return (
//       <div className="bg-white rounded-lg border border-gray-200 p-6 overflow-x-auto max-h-[calc(100vh-400px)] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100">
//         <div className="min-w-max">
//           {/* Day Headers */}
//           <div className="flex gap-2 mb-4 sticky top-0 bg-white z-10 pb-2">
//             <div className="w-20 flex-shrink-0"></div>
//             {weekDays.map((day, index) => {
//               const isToday = new Date().toDateString() === day.toDateString();
//               return (
//                 <div key={index} className="flex-1 min-w-32 text-center">
//                   <div className={`font-semibold ${isToday ? 'text-indigo-600' : 'text-gray-700'}`}>
//                     {dayNames[day.getDay()]}
//                   </div>
//                   <div className={`text-2xl mt-1 ${isToday ? 'text-indigo-600' : 'text-gray-500'}`}>
//                     {day.getDate()}
//                   </div>
//                 </div>
//               );
//             })}
//           </div>

//           {/* Time Slots */}
//           {timeSlots.map((time) => (
//             <div key={time} className="flex gap-2 mb-2">
//               <div className="w-20 flex-shrink-0 text-sm text-gray-500 pt-2 font-medium">
//                 {time}
//               </div>
//               {weekDays.map((day, index) => {
//                 const slotAppointments = getAppointmentsForTimeSlot(day, time);
//                 return (
//                   <div key={index} className="flex-1 min-w-32 min-h-16 bg-gray-50 rounded-lg p-2 border border-gray-200">
//                     {slotAppointments.map((apt) => (
//                       <div
//                         key={apt.id}
//                         className={`${getStatusColor(apt.status)} bg-opacity-10 border rounded px-2 py-1 text-xs hover:bg-opacity-20 transition-colors cursor-pointer mb-1`}
//                       >
//                         <div className="font-semibold text-gray-900 truncate">{apt.patientName}</div>
//                         <div className="text-gray-600 truncate">{apt.startTime}</div>
//                       </div>
//                     ))}
//                   </div>
//                 );
//               })}
//             </div>
//           ))}
//         </div>
//       </div>
//     );
//   };

//   // Render Month View
//   const renderMonthView = () => {
//     const { daysInMonth, startingDayOfWeek } = getDaysInMonth(currentDate);
//     const calendarDays = [];
    
//     for (let i = 0; i < startingDayOfWeek; i++) {
//       calendarDays.push(null);
//     }
//     for (let day = 1; day <= daysInMonth; day++) {
//       calendarDays.push(day);
//     }

//     return (
//       <div className="bg-white rounded-lg border border-gray-200 p-6 max-h-[calc(100vh-400px)] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100">
//         {/* Day Headers */}
//         <div className="grid grid-cols-7 gap-4 mb-4 sticky top-0 bg-white z-10 pb-2">
//           {dayNames.map((day) => (
//             <div key={day} className="text-center text-gray-600 font-semibold py-2">
//               {day}
//             </div>
//           ))}
//         </div>

//         {/* Calendar Days */}
//         <div className="grid grid-cols-7 gap-4">
//           {calendarDays.map((day, index) => {
//             if (!day) {
//               return <div key={`empty-${index}`} className="aspect-square" />;
//             }

//             const dateObj = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
//             const dayAppointments = getAppointmentsForDate(dateObj);
//             const isToday = new Date().toDateString() === dateObj.toDateString();

//             return (
//               <div
//                 key={day}
//                 className={`aspect-square bg-gray-50 rounded-lg p-3 border-2 transition-all hover:border-indigo-300 cursor-pointer ${
//                   isToday ? 'border-indigo-600 bg-indigo-50' : 'border-gray-200'
//                 }`}
//                 onClick={() => {
//                   setCurrentDate(dateObj);
//                   setView('day');
//                 }}
//               >
//                 <div className={`text-sm font-semibold mb-2 ${isToday ? 'text-indigo-600' : 'text-gray-700'}`}>
//                   {day}
//                 </div>
//                 <div className="space-y-1 overflow-y-auto max-h-20 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
//                   {dayAppointments.slice(0, 3).map((apt) => (
//                     <div
//                       key={apt.id}
//                       className={`text-xs ${getStatusColor(apt.status)} bg-opacity-10 border rounded px-2 py-1 hover:bg-opacity-20 transition-colors`}
//                     >
//                       <div className="font-semibold text-gray-900 truncate">{apt.startTime}</div>
//                       <div className="text-gray-700 truncate">{apt.patientName}</div>
//                     </div>
//                   ))}
//                   {dayAppointments.length > 3 && (
//                     <div className="text-xs text-gray-500 font-medium">
//                       +{dayAppointments.length - 3} more
//                     </div>
//                   )}
//                 </div>
//               </div>
//             );
//           })}
//         </div>
//       </div>
//     );
//   };

//   return (
//     <div className="min-h-screen bg-gray-50 p-6 w-full">
//       <style>{`
//         /* Custom Scrollbar Styles */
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
        
//         .scrollbar-thumb-gray-400::-webkit-scrollbar-thumb {
//           background: #9ca3af;
//         }
        
//         .scrollbar-thumb-gray-300::-webkit-scrollbar-thumb {
//           background: #d1d5db;
//         }
        
//         .scrollbar-track-gray-100::-webkit-scrollbar-track {
//           background: #f3f4f6;
//         }
        
//         .scrollbar-track-transparent::-webkit-scrollbar-track {
//           background: transparent;
//         }
//       `}</style>

//       {/* Header */}
//       <div className="w-full max-w-none mb-6">
//         <div className="flex items-center gap-3 mb-4">
//           <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
//             <CalendarDays className="w-6 h-6 text-white" />
//           </div>
//           <div>
//             <h1 className="text-3xl font-bold text-gray-900">All Appointments</h1>
//             <p className="text-gray-500">View and manage appointments in calendar view</p>
//           </div>
        
//         </div>

//         {/* Error Message */}
//         {error && (
//           <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
//             <strong>Error:</strong> {error}
//           </div>
//         )}

//         {/* Filters */}
//         <div className="bg-white rounded-lg border border-gray-200 p-4">
//           <div className="flex items-center gap-4 flex-wrap">
//             {/* Search */}
//             <div className="flex-1 min-w-64 relative">
//               <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
//               <input
//                 type="text"
//                 placeholder="Search appointments by appointment code"
//                 value={searchQuery}
//                 onChange={(e) => setSearchQuery(e.target.value)}
//                 className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
//               />
//             </div>

//             {/* Doctor Filter */}
//             <select
//               value={doctorFilter}
//               onChange={(e) => setDoctorFilter(e.target.value)}
//               className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white text-gray-700"
//             >
//               <option value="all">All Doctors</option>
//               {doctors.map((doctor) => (
//                 <option key={doctor.id} value={doctor.id}>
//                   {doctor.name}
//                 </option>
//               ))}
//             </select>

//             {/* Status Filter */}
//             <select
//               value={statusFilter}
//               onChange={(e) => setStatusFilter(e.target.value)}
//               className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white text-gray-700"
//             >
//               <option value="all">All Statuses</option>
//               <option value="CONFIRMED">Confirmed</option>
//               <option value="SCHEDULED">Scheduled</option>
//               <option value="COMPLETED">Completed</option>
//               <option value="CANCELLED">Cancelled</option>
//               <option value="DRAFT">Draft</option>
//             </select>

//             {/* Payment Status Filter */}
//             <select
//               value={paymentStatusFilter}
//               onChange={(e) => setPaymentStatusFilter(e.target.value)}
//               className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white text-gray-700"
//             >
//               <option value="all">All Payment Statuses</option>
//               <option value="PAID">Paid</option>
//               <option value="PENDING">Pending</option>
//               <option value="INITIATED">Initiated</option>
//               <option value="REFUNDED">Refunded</option>
//             </select>
//           </div>
//         </div>
//       </div>

//       {/* Controls */}
//       <div className="w-full max-w-none bg-white rounded-lg border border-gray-200 p-6 mb-6">
//         <div className="flex items-center justify-between flex-wrap gap-4">
//           <h2 className="text-xl font-semibold text-gray-900">Calendar View</h2>

//           <div className="flex items-center gap-3 flex-wrap">
//             {/* View Toggle */}
//             <div className="flex bg-gray-100 rounded-lg p-1">
//               {['Day', 'Week', 'Month'].map((v) => (
//                 <button
//                   key={v}
//                   onClick={() => setView(v.toLowerCase())}
//                   className={`px-4 py-1.5 rounded transition-colors font-medium ${
//                     view === v.toLowerCase()
//                       ? 'bg-white text-indigo-600 shadow-sm'
//                       : 'text-gray-600 hover:text-gray-900'
//                   }`}
//                 >
//                   {v}
//                 </button>
//               ))}
//             </div>

//             {/* Navigation */}
//             <div className="flex items-center gap-2">
//               <button
//                 onClick={() => navigate(-1)}
//                 className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
//               >
//                 <ChevronLeft className="w-5 h-5 text-gray-600" />
//               </button>
//               <button
//                 onClick={() => setCurrentDate(new Date())}
//                 className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors font-medium text-gray-700"
//               >
//                 Today
//               </button>
//               <button
//                 onClick={() => navigate(1)}
//                 className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
//               >
//                 <ChevronRight className="w-5 h-5 text-gray-600" />
//               </button>
//               <span className="ml-2 font-semibold text-gray-900">
//                 {getDateRangeText()}
//               </span>
//             </div>

//             {/* New Appointment Button */}
//             <button className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition-colors font-medium">
//               <Plus className="w-5 h-5" />
//               New Appointment
//             </button>
//           </div>
//         </div>
//       </div>

//       {/* Calendar View */}
//       <div className="w-full max-w-none">
//         {loading ? (
//           <div className="bg-white rounded-lg border border-gray-200 p-12 flex items-center justify-center">
//             <div className="text-center">
//               <Loader2 className="w-12 h-12 animate-spin text-indigo-600 mx-auto mb-4" />
//               <p className="text-gray-600">Loading appointments...</p>
//             </div>
//           </div>
//         ) : (
//           <>
//             {view === 'day' && renderDayView()}
//             {view === 'week' && renderWeekView()}
//             {view === 'month' && renderMonthView()}
//           </>
//         )}
//       </div>
//     </div>
//   );
// };

// export default AppointmentCalendar;

import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Plus, CalendarDays, Search, Filter, Loader2 } from 'lucide-react';

// Type Definitions
interface Appointment {
  id: number;
  code: string;
  date: Date;
  startTime: string;
  endTime: string;
  patientName: string;
  doctorName: string;
  doctorId: number;
  status: AppointmentStatus;
  paymentStatus: PaymentStatus;
  uid: string;
}

interface Doctor {
  id: number;
  name: string;
}

interface ApiAppointment {
  apptId: number;
  apptCode: string;
  apptUid: string;
  slotStartsAt: string;
  slotEndsAt: string;
  patientName: string;
  doctorFirstName: string;
  doctorLastName: string;
  doctorId: number;
  status: string;
  paymentStatus: string;
}

interface ApiResponse {
  content: ApiAppointment[];
}

type ViewType = 'day' | 'week' | 'month';
type AppointmentStatus = 'CONFIRMED' | 'Confirmed' | 'SCHEDULED' | 'Scheduled' | 'COMPLETED' | 'Completed' | 'CANCELLED' | 'Cancelled' | 'DRAFT' | 'Draft';
type PaymentStatus = 'PAID' | 'Paid' | 'PENDING' | 'Pending' | 'INITIATED' | 'Initiated' | 'REFUNDED' | 'Refunded';

const AppointmentCalendar: React.FC = () => {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [view, setView] = useState<ViewType>('month');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState<string>('all');
  const [doctorFilter, setDoctorFilter] = useState<string>('all');
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch appointments from API
  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async (): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('http://45.194.46.34:20040/dev/api/v2/appointments/query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          pageNumber: 0,
          pageSize: 1000 // Fetch all appointments
        })
      });

      if (!response.ok) {
        throw new Error('Failed to fetch appointments');
      }

      const data: ApiResponse = await response.json();
      
      // Transform API data to match component structure
      const transformedAppointments: Appointment[] = data.content.map((apt: ApiAppointment) => {
        const startDate = new Date(apt.slotStartsAt);
        const endDate = new Date(apt.slotEndsAt);
        
        return {
          id: apt.apptId,
          code: apt.apptCode,
          date: startDate,
          startTime: startDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          endTime: endDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          patientName: apt.patientName,
          doctorName: `Dr. ${apt.doctorFirstName} ${apt.doctorLastName}`,
          doctorId: apt.doctorId,
          status: apt.status as AppointmentStatus,
          paymentStatus: apt.paymentStatus as PaymentStatus,
          uid: apt.apptUid
        };
      });

      setAppointments(transformedAppointments);
      
      // Extract unique doctors
      const uniqueDoctors: Doctor[] = Array.from(
        new Map(
          transformedAppointments.map(apt => [apt.doctorId, apt.doctorName])
        ).entries()
      ).map(([id, name]) => ({ id, name }));
      
      setDoctors(uniqueDoctors);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      console.error('Error fetching appointments:', err);
    } finally {
      setLoading(false);
    }
  };

  const timeSlots: string[] = [
    '08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM',
    '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'
  ];

  const getStatusColor = (status: AppointmentStatus): string => {
    const colors: Record<string, string> = {
      'CONFIRMED': 'bg-blue-600 border-blue-500 text-blue-100',
      'Confirmed': 'bg-blue-600 border-blue-500 text-blue-100',
      'SCHEDULED': 'bg-purple-600 border-purple-500 text-purple-100',
      'Scheduled': 'bg-purple-600 border-purple-500 text-purple-100',
      'COMPLETED': 'bg-green-600 border-green-500 text-green-100',
      'Completed': 'bg-green-600 border-green-500 text-green-100',
      'CANCELLED': 'bg-red-600 border-red-500 text-red-100',
      'Cancelled': 'bg-red-600 border-red-500 text-red-100',
      'DRAFT': 'bg-yellow-600 border-yellow-500 text-yellow-100',
      'Draft': 'bg-yellow-600 border-yellow-500 text-yellow-100'
    };
    return colors[status] || 'bg-gray-600 border-gray-500 text-gray-100';
  };

  const filterAppointments = (apts: Appointment[]): Appointment[] => {
    return apts.filter(apt => {
      const matchesSearch = searchQuery === '' || 
        apt.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        apt.patientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        apt.doctorName.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = statusFilter === 'all' || apt.status === statusFilter;
      const matchesPayment = paymentStatusFilter === 'all' || apt.paymentStatus === paymentStatusFilter;
      const matchesDoctor = doctorFilter === 'all' || apt.doctorId.toString() === doctorFilter;
      
      return matchesSearch && matchesStatus && matchesPayment && matchesDoctor;
    });
  };

  const getDaysInMonth = (date: Date): { daysInMonth: number; startingDayOfWeek: number } => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    return { daysInMonth, startingDayOfWeek };
  };

  const getWeekDays = (date: Date): Date[] => {
    const day = date.getDay();
    const startOfWeek = new Date(date);
    startOfWeek.setDate(date.getDate() - day);
    
    const weekDays: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const weekDay = new Date(startOfWeek);
      weekDay.setDate(startOfWeek.getDate() + i);
      weekDays.push(weekDay);
    }
    return weekDays;
  };

  const getAppointmentsForDate = (date: Date): Appointment[] => {
    const filtered = filterAppointments(appointments);
    return filtered.filter(apt => 
      apt.date.getDate() === date.getDate() &&
      apt.date.getMonth() === date.getMonth() &&
      apt.date.getFullYear() === date.getFullYear()
    );
  };

  const getAppointmentsForTimeSlot = (date: Date, timeSlot: string): Appointment[] => {
    const filtered = filterAppointments(appointments);
    return filtered.filter(apt => {
      const aptDate = apt.date;
      return aptDate.getDate() === date.getDate() &&
        aptDate.getMonth() === date.getMonth() &&
        aptDate.getFullYear() === date.getFullYear() &&
        apt.startTime.startsWith(timeSlot.split(':')[0]);
    });
  };

  const navigate = (direction: number): void => {
    if (view === 'day') {
      const newDate = new Date(currentDate);
      newDate.setDate(currentDate.getDate() + direction);
      setCurrentDate(newDate);
    } else if (view === 'week') {
      const newDate = new Date(currentDate);
      newDate.setDate(currentDate.getDate() + (direction * 7));
      setCurrentDate(newDate);
    } else {
      setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + direction, 1));
    }
  };

  const monthNames: string[] = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const dayNames: string[] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const getDateRangeText = (): string => {
    if (view === 'day') {
      return currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    } else if (view === 'week') {
      const weekDays = getWeekDays(currentDate);
      const start = weekDays[0];
      const end = weekDays[6];
      return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
    } else {
      return `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`;
    }
  };

  // Render Day View
  const renderDayView = (): JSX.Element => {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6 max-h-[calc(100vh-400px)] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100">
        <div className="space-y-2">
          {timeSlots.map((time) => {
            const slotAppointments = getAppointmentsForTimeSlot(currentDate, time);
            
            return (
              <div key={time} className="flex gap-4 min-h-16">
                <div className="w-24 flex-shrink-0 text-sm text-gray-500 pt-2 font-medium">
                  {time}
                </div>
                <div className="flex-1 border-l-2 border-gray-200 pl-4 py-2">
                  {slotAppointments.map((apt) => (
                    <div
                      key={apt.id}
                      className={`${getStatusColor(apt.status)} bg-opacity-10 border rounded-lg px-4 py-3 mb-2 hover:bg-opacity-20 transition-colors cursor-pointer`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-semibold text-gray-900">{apt.patientName}</div>
                          <div className="text-sm text-gray-600 mt-1">
                            {apt.doctorName} • {apt.code}
                          </div>
                          <div className="flex gap-2 mt-2">
                            <span className={`text-xs px-2 py-1 rounded ${getStatusColor(apt.status)}`}>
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
  };

  // Render Week View
  const renderWeekView = (): JSX.Element => {
    const weekDays = getWeekDays(currentDate);
    
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6 overflow-x-auto max-h-[calc(100vh-400px)] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100">
        <div className="min-w-max">
          {/* Day Headers */}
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

          {/* Time Slots */}
          {timeSlots.map((time) => (
            <div key={time} className="flex gap-2 mb-2">
              <div className="w-20 flex-shrink-0 text-sm text-gray-500 pt-2 font-medium">
                {time}
              </div>
              {weekDays.map((day, index) => {
                const slotAppointments = getAppointmentsForTimeSlot(day, time);
                return (
                  <div key={index} className="flex-1 min-w-32 min-h-16 bg-gray-50 rounded-lg p-2 border border-gray-200">
                    {slotAppointments.map((apt) => (
                      <div
                        key={apt.id}
                        className={`${getStatusColor(apt.status)} bg-opacity-10 border rounded px-2 py-1 text-xs hover:bg-opacity-20 transition-colors cursor-pointer mb-1`}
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
  };

  // Render Month View
  const renderMonthView = (): JSX.Element => {
    const { daysInMonth, startingDayOfWeek } = getDaysInMonth(currentDate);
    const calendarDays: (number | null)[] = [];
    
    for (let i = 0; i < startingDayOfWeek; i++) {
      calendarDays.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      calendarDays.push(day);
    }

    return (
      <div className="bg-white rounded-lg border border-gray-200 p-6 max-h-[calc(100vh-400px)] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100">
        {/* Day Headers */}
        <div className="grid grid-cols-7 gap-4 mb-4 sticky top-0 bg-white z-10 pb-2">
          {dayNames.map((day) => (
            <div key={day} className="text-center text-gray-600 font-semibold py-2">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="grid grid-cols-7 gap-4">
          {calendarDays.map((day, index) => {
            if (!day) {
              return <div key={`empty-${index}`} className="aspect-square" />;
            }

            const dateObj = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
            const dayAppointments = getAppointmentsForDate(dateObj);
            const isToday = new Date().toDateString() === dateObj.toDateString();

            return (
              <div
                key={day}
                className={`aspect-square bg-gray-50 rounded-lg p-3 border-2 transition-all hover:border-indigo-300 cursor-pointer ${
                  isToday ? 'border-indigo-600 bg-indigo-50' : 'border-gray-200'
                }`}
                onClick={() => {
                  setCurrentDate(dateObj);
                  setView('day');
                }}
              >
                <div className={`text-sm font-semibold mb-2 ${isToday ? 'text-indigo-600' : 'text-gray-700'}`}>
                  {day}
                </div>
                <div className="space-y-1 overflow-y-auto max-h-20 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
                  {dayAppointments.slice(0, 3).map((apt) => (
                    <div
                      key={apt.id}
                      className={`text-xs ${getStatusColor(apt.status)} bg-opacity-10 border rounded px-2 py-1 hover:bg-opacity-20 transition-colors`}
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
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center">
            <CalendarDays className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">All Appointments</h1>
            <p className="text-gray-500">View and manage appointments in calendar view</p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center gap-4 flex-wrap">
            {/* Search */}
            <div className="flex-1 min-w-64 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search appointments by appointment code"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white text-gray-700"
            >
              <option value="all">All Statuses</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Scheduled">Scheduled</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>

            {/* Payment Status Filter */}
            <select
              value={paymentStatusFilter}
              onChange={(e) => setPaymentStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white text-gray-700"
            >
              <option value="all">All Payment Statuses</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
              <option value="Refunded">Refunded</option>
            </select>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="max-w-7xl mx-auto bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <h2 className="text-xl font-semibold text-gray-900">Calendar View</h2>

          <div className="flex items-center gap-3 flex-wrap">
            {/* View Toggle */}
            <div className="flex bg-gray-100 rounded-lg p-1">
              {['Day', 'Week', 'Month'].map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v.toLowerCase())}
                  className={`px-4 py-1.5 rounded transition-colors font-medium ${
                    view === v.toLowerCase()
                      ? 'bg-white text-indigo-600 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>

            {/* Navigation */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate(-1)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronLeft className="w-5 h-5 text-gray-600" />
              </button>
              <button
                onClick={() => setCurrentDate(new Date())}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors font-medium text-gray-700"
              >
                Today
              </button>
              <button
                onClick={() => navigate(1)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ChevronRight className="w-5 h-5 text-gray-600" />
              </button>
              <span className="ml-2 font-semibold text-gray-900">
                {getDateRangeText()}
              </span>
            </div>

            {/* New Appointment Button */}
            <button className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition-colors font-medium">
              <Plus className="w-5 h-5" />
              New Appointment
            </button>
          </div>
        </div>
      </div>

      {/* Calendar View */}
      <div className="max-w-7xl mx-auto">
        {view === 'day' && renderDayView()}
        {view === 'week' && renderWeekView()}
        {view === 'month' && renderMonthView()}
      </div>
    </div>
  );
};

export default AppointmentCalendar;