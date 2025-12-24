// import React from 'react';
// import type { CalendarAppointment } from '../api/model';
// import { CALENDAR_COLORS } from '../constants/colors';

// interface AppointmentCardProps {
//     appointment: CalendarAppointment;
//     onClick: () => void;
//     getStatusColor: (status: string) => string;
// }

// export function AppointmentCard({ appointment, onClick, getStatusColor }: AppointmentCardProps) {
//     return (
//         <div
//             onClick={onClick}
//             className={`${getStatusColor(appointment.status)} rounded-lg px-4 py-3 mb-2 hover:brightness-95 transition-all cursor-pointer shadow-sm`}
//         >
//             <div className="flex items-center justify-between">
//                 <div>
//                     <div className={`font-semibold ${CALENDAR_COLORS.grid.appointmentText}`}>{appointment.patientName}</div>
//                     <div className={`text-sm mt-1 ${CALENDAR_COLORS.grid.appointmentSubtext}`}>
//                         {appointment.code}
//                     </div>
//                     <div className={`text-xs mt-0.5 ${CALENDAR_COLORS.grid.appointmentSubtext} opacity-75`}>
//                         {appointment.doctorName}
//                     </div>
//                     <div className="flex gap-2 mt-2">
//                         <span className={`text-xs px-2 py-1 rounded ${getStatusColor(appointment.status)}`}>
//                             {appointment.status}
//                         </span>
//                         <span className={`text-xs px-2 py-1 rounded ${CALENDAR_COLORS.controls.toggleBg} ${CALENDAR_COLORS.controls.toggleInactive}`}>
//                             {appointment.paymentStatus}
//                         </span>
//                     </div>
//                 </div>
//                 <div className={`text-sm ${CALENDAR_COLORS.grid.appointmentSubtext}`}>
//                     {appointment.startTime} - {appointment.endTime}
//                 </div>
//             </div>
//         </div>
//     );
// }
