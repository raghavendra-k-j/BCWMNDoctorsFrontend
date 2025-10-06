import React from "react";
import { Avatar } from "@/ui/components/avatar";
import { Button } from "@/ui/components/button";
import {
    Calendar,
    Clock,
    ChevronLeft,
    ChevronRight,
    Plus,
    MoreHorizontal
} from "lucide-react";
import type { Doctor, TimeSlot, CalendarView, Holiday, SlotStatus } from "./types";
import { SlotStatus as SlotStatusEnum, getSlotStatusColor, getSlotStatusLabel, isWeekend, isHoliday } from "./types";

interface CalendarViewProps {
    view: CalendarView;
    doctors: Doctor[];
    slots: TimeSlot[];
    holidays: Holiday[];
    selectedDate: Date;
    onDateChange: (date: Date) => void;
    onSlotSelect?: (slot: TimeSlot) => void;
    onAddAppointment?: (doctorId: string, timeSlot: string, date: string) => void;
    currentPage?: number;
    doctorsPerPage?: number;
}

export function NotionCalendarView({
    view,
    doctors,
    slots,
    holidays,
    selectedDate,
    onDateChange,
    onSlotSelect,
    onAddAppointment,
    currentPage = 1,
    doctorsPerPage = 10
}: CalendarViewProps) {
    // Time slots from 8 AM to 6 PM
    const timeSlots = Array.from({ length: 11 }, (_, i) => {
        const hour = i + 8;
        return `${hour > 12 ? hour - 12 : hour}:00 ${hour >= 12 ? 'PM' : 'AM'}`;
    });

    const getWeekDates = (date: Date): Date[] => {
        const week = [];
        const curr = new Date(date);
        const first = curr.getDate() - curr.getDay();
        
        for (let i = 0; i < 7; i++) {
            const day = new Date(curr);
            day.setDate(first + i);
            week.push(day);
        }
        return week;
    };

    const formatDate = (date: Date, format: 'full' | 'short' | 'day' | 'month') => {
        switch (format) {
            case 'full':
                return date.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
            case 'short':
                return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
            case 'day':
                return date.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' });
            case 'month':
                return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
        }
    };

    const isSameDay = (date1: Date, date2: Date) => {
        return date1.getFullYear() === date2.getFullYear() &&
               date1.getMonth() === date2.getMonth() &&
               date1.getDate() === date2.getDate();
    };

    const isToday = (date: Date) => {
        return isSameDay(date, new Date());
    };

    const getSlotsForDateAndTime = (date: Date, time: string, doctorId: string) => {
        const dateStr = date.toISOString().split('T')[0];
        return slots.find(slot => 
            slot.date === dateStr && 
            slot.time === time &&
            slot.doctorId === doctorId
        );
    };

    const getDoctorColor = (doctorId: string) => {
        const colors = [
            'bg-blue-500/10 text-blue-700 border-blue-500/20 hover:bg-blue-500/20',
            'bg-purple-500/10 text-purple-700 border-purple-500/20 hover:bg-purple-500/20',
            'bg-pink-500/10 text-pink-700 border-pink-500/20 hover:bg-pink-500/20',
            'bg-orange-500/10 text-orange-700 border-orange-500/20 hover:bg-orange-500/20',
            'bg-teal-500/10 text-teal-700 border-teal-500/20 hover:bg-teal-500/20',
            'bg-indigo-500/10 text-indigo-700 border-indigo-500/20 hover:bg-indigo-500/20',
        ];
        const index = parseInt(doctorId) % colors.length;
        return colors[index];
    };

    // Pagination for doctors
    const startIndex = (currentPage - 1) * doctorsPerPage;
    const endIndex = startIndex + doctorsPerPage;
    const paginatedDoctors = doctors.slice(startIndex, endIndex);

    const AppointmentCell = ({ slot, doctor, date }: { slot?: TimeSlot; doctor: Doctor; date: Date }) => {
        const holiday = isHoliday(date, holidays);
        const weekend = isWeekend(date);
        
        // If no slot data, check if it's a holiday or weekend
        if (!slot) {
            if (holiday) {
                return (
                    <div className="h-full min-h-[60px] flex items-center justify-center bg-red-50 border-l border-t border-red-200">
                        <div className="text-center">
                            <div className="text-xs text-red-600 font-medium">{holiday.name}</div>
                            <div className="text-[10px] text-red-500 mt-0.5">Holiday</div>
                        </div>
                    </div>
                );
            }
            
            if (weekend) {
                return (
                    <div className="h-full min-h-[60px] flex items-center justify-center bg-blue-50/50 border-l border-t border-blue-100">
                        <div className="text-xs text-blue-500">Weekend</div>
                    </div>
                );
            }
            
            // Empty slot - show add button on hover
            return (
                <div className="h-full min-h-[60px] flex items-center justify-center hover:bg-blue-50 transition-colors group border-l border-t border-gray-100">
                    <button
                        onClick={() => {
                            const dateStr = date.toISOString().split('T')[0];
                            onAddAppointment?.(doctor.id, '', dateStr);
                        }}
                        className="opacity-0 group-hover:opacity-100 transition-opacity w-8 h-8 rounded-md hover:bg-blue-100 flex items-center justify-center"
                    >
                        <Plus className="w-4 h-4 text-gray-400" />
                    </button>
                </div>
            );
        }

        // Get status-based styling
        const statusColor = getSlotStatusColor(slot.status, getDoctorColor(doctor.id));
        
        // FREE status - show add button
        if (slot.status === SlotStatusEnum.FREE) {
            return (
                <div className="h-full min-h-[60px] flex items-center justify-center hover:bg-blue-50 transition-colors group border-l border-t border-gray-100">
                    <button
                        onClick={() => {
                            const dateStr = date.toISOString().split('T')[0];
                            onAddAppointment?.(doctor.id, slot.time, dateStr);
                        }}
                        className="opacity-0 group-hover:opacity-100 transition-opacity w-8 h-8 rounded-md hover:bg-blue-100 flex items-center justify-center"
                    >
                        <Plus className="w-4 h-4 text-gray-400" />
                    </button>
                </div>
            );
        }

        // BREAK status
        if (slot.status === SlotStatusEnum.BREAK) {
            return (
                <div className={`h-full min-h-[60px] flex items-center justify-center border-l border-t ${statusColor}`}>
                    <div className="text-center">
                        <div className="text-xs font-medium">Break</div>
                        {slot.reason && <div className="text-[10px] mt-0.5 opacity-70">{slot.reason}</div>}
                    </div>
                </div>
            );
        }

        // UNAVAILABLE status
        if (slot.status === SlotStatusEnum.UNAVAILABLE) {
            return (
                <div className={`h-full min-h-[60px] flex items-center justify-center border-l border-t ${statusColor}`}>
                    <div className="text-center">
                        <div className="text-xs font-medium">Unavailable</div>
                        {slot.reason && <div className="text-[10px] mt-0.5 opacity-70">{slot.reason}</div>}
                    </div>
                </div>
            );
        }

        // HOLIDAY status
        if (slot.status === SlotStatusEnum.HOLIDAY) {
            const holidayInfo = isHoliday(date, holidays);
            return (
                <div className={`h-full min-h-[60px] flex items-center justify-center border-l border-t ${statusColor}`}>
                    <div className="text-center">
                        <div className="text-xs font-medium">{holidayInfo?.name || 'Holiday'}</div>
                        <div className="text-[10px] mt-0.5 opacity-70">Closed</div>
                    </div>
                </div>
            );
        }

        // BUSY status - show booking details
        if (slot.status === SlotStatusEnum.BUSY && slot.booking) {
            return (
                <div
                    className={`h-full min-h-[60px] p-2 cursor-pointer transition-all border-l border-t rounded-md ${statusColor}`}
                    onClick={() => onSlotSelect?.(slot)}
                >
                    <div className="flex flex-col h-full justify-center">
                        <div className="font-semibold text-xs truncate">{slot.booking.patientName}</div>
                        <div className="text-xs opacity-70 truncate">{slot.booking.purpose}</div>
                        {slot.booking.appointmentStatus && (
                            <div className="text-xs mt-1">
                                <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-medium ${
                                    slot.booking.appointmentStatus === 'completed' ? 'bg-green-500/20 text-green-700' :
                                    slot.booking.appointmentStatus === 'registered' ? 'bg-blue-500/20 text-blue-700' :
                                    slot.booking.appointmentStatus === 'vital_sign_required' ? 'bg-amber-500/20 text-amber-700' :
                                    'bg-gray-500/20 text-gray-700'
                                }`}>
                                    {slot.booking.appointmentStatus.split('_').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            );
        }

        // Default fallback
        return (
            <div className="h-full min-h-[60px] flex items-center justify-center bg-gray-50 border-l border-t border-gray-200">
                <div className="text-xs text-gray-400">-</div>
            </div>
        );
    };

    // DAY VIEW - Doctors as Rows, Time Slots as Columns
    if (view === 'day') {
        return (
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50 sticky top-0 z-10">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-48 bg-gray-50 sticky left-0 z-20">
                                    Doctor
                                </th>
                                {timeSlots.map((time) => (
                                    <th key={time} className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[150px]">
                                        {time}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {paginatedDoctors.map((doctor) => (
                                <tr key={doctor.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap bg-gray-50 sticky left-0 z-10">
                                        <div className="flex items-center">
                                            <Avatar
                                                id={doctor.id}
                                                name={doctor.name}
                                                sizeClass="w-10 h-10"
                                                textSizeClass="text-sm"
                                            />
                                            <div className="ml-4">
                                                <div className="text-sm font-medium text-gray-900">{doctor.name}</div>
                                                <div className="text-sm text-gray-500">{doctor.specialty}</div>
                                            </div>
                                        </div>
                                    </td>
                                    {timeSlots.map((time) => {
                                        const slot = getSlotsForDateAndTime(selectedDate, time, doctor.id);
                                        return (
                                            <td key={time} className="px-3 py-2 border-r border-gray-100">
                                                <AppointmentCell slot={slot} doctor={doctor} date={selectedDate} />
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    }

    // WEEK VIEW - Doctors as Rows, Days as Columns (with time aggregation)
    if (view === 'week') {
        const weekDates = getWeekDates(selectedDate);

        return (
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50 sticky top-0 z-10">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-48 bg-gray-50 sticky left-0 z-20">
                                    Doctor
                                </th>
                                {weekDates.map((date) => {
                                    const weekend = isWeekend(date);
                                    const holiday = isHoliday(date, holidays);
                                    return (
                                        <th key={date.toISOString()} className={`px-3 py-3 text-center text-xs font-medium uppercase tracking-wider min-w-[140px] ${
                                            holiday ? 'bg-red-50 text-red-700' :
                                            weekend ? 'bg-blue-50 text-blue-600' :
                                            isToday(date) ? 'bg-blue-100 text-blue-700' : 
                                            'bg-gray-50 text-gray-500'
                                        }`}>
                                            <div>{formatDate(date, 'day').split(' ')[0]}</div>
                                            <div className="text-2xl font-bold mt-1">{date.getDate()}</div>
                                            {holiday && <div className="text-[10px] mt-0.5">{holiday.name}</div>}
                                        </th>
                                    );
                                })}
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {paginatedDoctors.map((doctor) => (
                                <tr key={doctor.id} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap bg-gray-50 sticky left-0 z-10">
                                        <div className="flex items-center">
                                            <Avatar
                                                id={doctor.id}
                                                name={doctor.name}
                                                sizeClass="w-10 h-10"
                                                textSizeClass="text-sm"
                                            />
                                            <div className="ml-4">
                                                <div className="text-sm font-medium text-gray-900">{doctor.name}</div>
                                                <div className="text-sm text-gray-500">{doctor.specialty}</div>
                                            </div>
                                        </div>
                                    </td>
                                    {weekDates.map((date) => {
                                        const dateStr = date.toISOString().split('T')[0];
                                        const weekend = isWeekend(date);
                                        const holiday = isHoliday(date, holidays);
                                        
                                        // Filter slots for BUSY status only (actual appointments)
                                        const busySlots = slots.filter(s => 
                                            s.date === dateStr && 
                                            s.doctorId === doctor.id &&
                                            s.status === SlotStatusEnum.BUSY &&
                                            s.booking
                                        );
                                        
                                        // Check for special statuses (break, unavailable, etc.)
                                        const specialStatus = slots.find(s =>
                                            s.date === dateStr &&
                                            s.doctorId === doctor.id &&
                                            [SlotStatusEnum.BREAK, SlotStatusEnum.UNAVAILABLE, SlotStatusEnum.HOLIDAY].includes(s.status)
                                        );

                                        const bgClass = holiday ? 'bg-red-50/30' :
                                                       weekend ? 'bg-blue-50/30' :
                                                       isToday(date) ? 'bg-blue-50/50' : 
                                                       '';

                                        return (
                                            <td key={date.toISOString()} className={`px-2 py-2 border-r border-gray-100 align-top ${bgClass}`}>
                                                <div className="space-y-1 min-h-[80px]">
                                                    {holiday && (
                                                        <div className="text-xs text-center text-red-600 font-medium py-2">
                                                            {holiday.name}
                                                        </div>
                                                    )}
                                                    {!holiday && specialStatus && (
                                                        <div className={`text-xs text-center font-medium py-2 rounded ${getSlotStatusColor(specialStatus.status)}`}>
                                                            {getSlotStatusLabel(specialStatus.status)}
                                                        </div>
                                                    )}
                                                    {!holiday && !specialStatus && busySlots.slice(0, 3).map((slot, idx) => (
                                                        <div
                                                            key={idx}
                                                            className={`text-xs p-1.5 rounded border cursor-pointer transition-all ${getDoctorColor(doctor.id)}`}
                                                            onClick={() => onSlotSelect?.(slot)}
                                                        >
                                                            <div className="font-semibold truncate">{slot.time}</div>
                                                            <div className="truncate opacity-80">{slot.booking?.patientName}</div>
                                                        </div>
                                                    ))}
                                                    {!holiday && !specialStatus && busySlots.length > 3 && (
                                                        <div className="text-xs text-gray-500 text-center py-1">
                                                            +{busySlots.length - 3} more
                                                        </div>
                                                    )}
                                                    {!holiday && !specialStatus && busySlots.length === 0 && !weekend && (
                                                        <div className="h-full flex items-center justify-center group">
                                                            <button
                                                                onClick={() => onAddAppointment?.(doctor.id, '9:00 AM', dateStr)}
                                                                className="opacity-0 group-hover:opacity-100 transition-opacity w-6 h-6 rounded-md hover:bg-blue-100 flex items-center justify-center"
                                                            >
                                                                <Plus className="w-4 h-4 text-gray-400" />
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    }

    return null;
}
