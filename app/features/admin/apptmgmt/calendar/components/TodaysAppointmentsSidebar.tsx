import React from 'react';
import { Observer } from 'mobx-react-lite';
import { CalendarViewContext } from '../store';
import { Calendar, User, Clock, ChevronDown } from 'lucide-react';
import { ApptStatus } from "@/domain/appt/models/appt-status";
import { CALENDAR_COLORS } from '../constants/colors';

export function TodaysAppointmentsSidebar() {
    const store = React.useContext(CalendarViewContext)!;

    return (
        <Observer>
            {() => {
                const today = new Date();

                // Get appointments for today, respecting ONLY the sidebar filters
                const todaysAppointments = store.appointments.filter(apt => {
                    const isToday = apt.date.getDate() === today.getDate() &&
                        apt.date.getMonth() === today.getMonth() &&
                        apt.date.getFullYear() === today.getFullYear();

                    const matchesDoctor = !store.sidebarDoctorFilter || String(apt.doctorId) === String(store.sidebarDoctorFilter);
                    const matchesSearch = !store.sidebarSearchQuery ||
                        apt.patientName.toLowerCase().includes(store.sidebarSearchQuery.toLowerCase());

                    return isToday && matchesDoctor && matchesSearch;
                });

                // Calculate summary counts dynamically based on ApptStatus
                const summaryCounts = todaysAppointments.reduce((acc, curr) => {
                    acc[curr.status] = (acc[curr.status] || 0) + 1;
                    return acc;
                }, {} as Record<string, number>);

                const getStatusDotColor = (status: string) => {
                    const statusKey = status as keyof typeof CALENDAR_COLORS.status;
                    return (CALENDAR_COLORS.status[statusKey] || CALENDAR_COLORS.status.DEFAULT).dot;
                };

                const getStatusBadgeStyle = (status: string) => {
                    const statusKey = status as keyof typeof CALENDAR_COLORS.status;
                    return (CALENDAR_COLORS.status[statusKey] || CALENDAR_COLORS.status.DEFAULT).badge;
                }

                return (
                    <div className={`w-96 flex flex-col h-full overflow-hidden ${CALENDAR_COLORS.sidebar.container}`}>
                        {/* Header */}
                        <div className="p-4 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Calendar className={`w-5 h-5 ${CALENDAR_COLORS.sidebar.headerIcon}`} />
                                <h2 className={`font-semibold text-lg ${CALENDAR_COLORS.sidebar.headerTitle}`}>Today's Appointments</h2>
                            </div>
                            <div className={`px-3 py-1 rounded-full text-sm font-medium ${CALENDAR_COLORS.sidebar.totalBadge}`}>
                                Total: {todaysAppointments.length}
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto px-4 pb-4">
                            {/* Summary Section */}
                            <div className={`rounded-xl p-4 mb-6 ${CALENDAR_COLORS.sidebar.summaryBg}`}>
                                <h3 className={`font-semibold mb-3 ${CALENDAR_COLORS.sidebar.summaryTitle}`}>Summary</h3>
                                <div className="grid grid-cols-2 gap-3">
                                    {ApptStatus.list.map(status => {
                                        const count = summaryCounts[status.value] || 0;

                                        return (
                                            <div key={status.value} className={`rounded-lg p-2 flex items-center justify-between ${CALENDAR_COLORS.sidebar.summaryCard}`}>
                                                <div className="flex items-center gap-2">
                                                    <div className={`w-2.5 h-2.5 rounded-full ${getStatusDotColor(status.value)}`}></div>
                                                    <span className={`text-sm ${CALENDAR_COLORS.sidebar.summaryText}`}>{status.label}</span>
                                                </div>
                                                <span className={`font-semibold ${CALENDAR_COLORS.sidebar.summaryCount}`}>{count}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Date Header */}
                            <div className={`mb-3 ${CALENDAR_COLORS.sidebar.dateHeader}`}>
                                {today.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                            </div>

                            {/* Filters */}
                            <div className="space-y-3 mb-4">
                                <div className="relative">
                                    <select
                                        className={`w-full appearance-none py-2 px-3 rounded-lg focus:outline-none focus:border-transparent cursor-pointer border ${CALENDAR_COLORS.sidebar.filterSelect} ${CALENDAR_COLORS.sidebar.filterFocusRing}`}
                                        value={store.sidebarSearchQuery}
                                        onChange={(e) => store.changeSidebarSearchQuery(e.target.value)}
                                    >
                                        <option value="">All Patients</option>
                                        {Array.from(new Set(store.appointments
                                            .filter(apt => apt.date.getDate() === today.getDate() && apt.date.getMonth() === today.getMonth() && apt.date.getFullYear() === today.getFullYear())
                                            .map(apt => apt.patientName)
                                        )).sort().map(name => (
                                            <option key={name} value={name}>{name}</option>
                                        ))}
                                    </select>
                                    <ChevronDown className={`absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 pointer-events-none ${CALENDAR_COLORS.sidebar.icon}`} />
                                </div>
                                <div className="relative">
                                    <select
                                        className={`w-full appearance-none py-2 px-3 rounded-lg focus:outline-none focus:border-transparent cursor-pointer border ${CALENDAR_COLORS.sidebar.filterSelect} ${CALENDAR_COLORS.sidebar.filterFocusRing}`}
                                        value={store.sidebarDoctorFilter || ""}
                                        onChange={(e) => store.changeSidebarDoctorFilter(e.target.value || null)}
                                    >
                                        <option value="">All Doctors</option>
                                        {store.doctors.map(doc => (
                                            <option key={doc.id} value={doc.id}>{doc.doctorName}</option>
                                        ))}
                                    </select>
                                    <ChevronDown className={`absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 pointer-events-none ${CALENDAR_COLORS.sidebar.icon}`} />
                                </div>
                            </div>

                            {/* List Header */}
                            <div className={`grid grid-cols-[1.5fr_1fr_1fr] gap-2 rounded-lg px-4 py-2 mb-3 text-sm font-medium ${CALENDAR_COLORS.sidebar.listHeader}`}>
                                <div>Patient</div>
                                <div>Time</div>
                                <div>Status</div>
                            </div>

                            {/* Appointment List */}
                            <div className="space-y-2">
                                {todaysAppointments.length === 0 ? (
                                    <div className={`text-center py-8 ${CALENDAR_COLORS.sidebar.emptyText}`}>
                                        <p>No appointments found</p>
                                    </div>
                                ) : (
                                    todaysAppointments.map(apt => (
                                        <div
                                            key={apt.id}
                                            onClick={() => store.navigateToAppointmentDetails(apt.id)}
                                            className={`grid grid-cols-[1.5fr_1fr_1fr] gap-2 items-center border rounded-lg px-4 py-3 hover:shadow-sm transition-all cursor-pointer ${CALENDAR_COLORS.sidebar.appointmentCard}`}
                                        >
                                            {/* Patient Name */}
                                            <div className="flex items-center gap-2 overflow-hidden">
                                                <User className={`w-3.5 h-3.5 flex-shrink-0 ${CALENDAR_COLORS.sidebar.icon}`} />
                                                <span className={`font-medium text-sm truncate ${CALENDAR_COLORS.sidebar.patientName}`} title={apt.patientName}>
                                                    {apt.patientName}
                                                </span>
                                            </div>

                                            {/* Time */}
                                            <div className={`flex items-center gap-1.5 text-sm ${CALENDAR_COLORS.sidebar.timeText}`}>
                                                <Clock className={`w-3.5 h-3.5 flex-shrink-0 ${CALENDAR_COLORS.sidebar.icon}`} />
                                                <span className="truncate">{apt.startTime}</span>
                                            </div>

                                            {/* Status */}
                                            <div className="flex justify-start">
                                                <span className={`text-xs px-2 py-0.5 rounded-full border font-medium truncate ${getStatusBadgeStyle(apt.status)}`}>
                                                    {apt.status.charAt(0) + apt.status.slice(1).toLowerCase()}
                                                </span>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                );
            }}
        </Observer>
    );
}
