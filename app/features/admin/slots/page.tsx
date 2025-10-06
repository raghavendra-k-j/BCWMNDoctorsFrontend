import React from "react";
import { useNavigate } from "react-router";
import { AppointmentSlots } from "@/features/appointments/slots-view";
import type { Doctor, Service, TimeSlot, CalendarView, Holiday } from "@/features/appointments/slots-view/exports";
import { SlotStatus } from "@/features/appointments/slots-view/exports";
import { Button } from "@/ui/components/button";
import { Bell, User } from "lucide-react";

export default function SlotsPage() {
    const navigate = useNavigate();
    const [selectedDate, setSelectedDate] = React.useState(new Date());
    const [calendarView, setCalendarView] = React.useState<CalendarView>('week');

    // Mock data for demonstration
    const doctors: Doctor[] = [
        { id: '1', name: 'Dr. Smith', specialty: 'Cardiology', avatar: '', services: ['cardiology'], color: '#3b82f6' },
        { id: '2', name: 'Dr. Johnson', specialty: 'Dermatology', avatar: '', services: ['dermatology'], color: '#8b5cf6' },
        { id: '3', name: 'Dr. Brown', specialty: 'Orthopedics', avatar: '', services: ['orthopedics'], color: '#ec4899' },
        { id: '4', name: 'Dr. Davis', specialty: 'Pediatrics', avatar: '', services: ['pediatrics'], color: '#f59e0b' },
        { id: '5', name: 'Dr. Wilson', specialty: 'Dentistry', avatar: '', services: ['dentistry'], color: '#10b981' },
        { id: '6', name: 'Dr. Taylor', specialty: 'Cardiology', avatar: '', services: ['cardiology'], color: '#06b6d4' },
        { id: '7', name: 'Dr. Anderson', specialty: 'Dermatology', avatar: '', services: ['dermatology'], color: '#6366f1' },
        { id: '8', name: 'Dr. Thomas', specialty: 'Orthopedics', avatar: '', services: ['orthopedics'], color: '#f43f5e' },
    ];

    const services: Service[] = [
        { id: 'cardiology', name: 'Cardiology', description: 'Heart and cardiovascular care' },
        { id: 'dermatology', name: 'Dermatology', description: 'Skin care and treatment' },
        { id: 'orthopedics', name: 'Orthopedics', description: 'Bone and joint care' },
        { id: 'pediatrics', name: 'Pediatrics', description: 'Child healthcare' },
        { id: 'dentistry', name: 'Dentistry', description: 'Dental care' },
    ];

    // Mock holidays
    const holidays: Holiday[] = [
        { id: '1', date: '2025-10-15', name: 'Dussehra', description: 'Hindu festival', recurring: false },
        { id: '2', date: '2025-11-01', name: 'Diwali', description: 'Festival of Lights', recurring: false },
        { id: '3', date: '2025-12-25', name: 'Christmas', description: 'Christmas Day', recurring: true },
        { id: '4', date: '2025-01-01', name: 'New Year', description: 'New Year Day', recurring: true },
        { id: '5', date: '2025-01-26', name: 'Republic Day', description: 'Indian Republic Day', recurring: true },
        { id: '6', date: '2025-08-15', name: 'Independence Day', description: 'Indian Independence Day', recurring: true },
    ];

    // Generate mock slots data
    const slots: TimeSlot[] = [];
    doctors.forEach(doctor => {
        // Generate slots for a week
        for (let dayOffset = -3; dayOffset <= 3; dayOffset++) {
            const date = new Date(selectedDate);
            date.setDate(date.getDate() + dayOffset);
            const dateStr = date.toISOString().split('T')[0];
            
            // Check if it's a weekend
            const dayOfWeek = date.getDay();
            const isWeekendDay = dayOfWeek === 0 || dayOfWeek === 6;
            
            // Check if it's a holiday
            const holiday = holidays.find(h => {
                if (h.recurring) {
                    return h.date.substring(5) === dateStr.substring(5);
                }
                return h.date === dateStr;
            });
            
            const timeSlots = ['9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM'];
            
            timeSlots.forEach((time, index) => {
                let status: SlotStatus;
                let booking = undefined;
                let reason = undefined;
                
                // If holiday, all slots are holidays
                if (holiday) {
                    status = SlotStatus.HOLIDAY;
                    reason = holiday.name;
                }
                // If weekend, mark as weekend (some doctors may still work)
                else if (isWeekendDay && Math.random() > 0.3) {
                    status = SlotStatus.WEEKEND;
                }
                // Lunch break at 12:00 PM
                else if (time === '12:00 PM') {
                    status = SlotStatus.BREAK;
                    reason = 'Lunch Break';
                }
                // Random unavailability
                else if (Math.random() > 0.9) {
                    status = SlotStatus.UNAVAILABLE;
                    reason = 'Not Available';
                }
                // Random bookings
                else if (Math.random() > 0.5) {
                    status = SlotStatus.BUSY;
                    booking = {
                        id: Math.random().toString(),
                        patientName: ['John Doe', 'Jane Smith', 'Bob Johnson', 'Alice Brown', 'Charlie Davis'][Math.floor(Math.random() * 5)],
                        purpose: ['Check-up', 'Consultation', 'Follow-up', 'Emergency'][Math.floor(Math.random() * 4)],
                        appointmentStatus: ['completed', 'registered', 'vital_sign_required'][Math.floor(Math.random() * 3)] as any,
                        duration: 30,
                        startTime: time,
                        endTime: time
                    };
                }
                // Free slot
                else {
                    status = SlotStatus.FREE;
                }
                
                slots.push({
                    time,
                    status,
                    doctorId: doctor.id,
                    date: dateStr,
                    booking,
                    reason
                });
            });
        }
    });

    const handleSlotSelect = (slot: TimeSlot) => {
        console.log('Selected slot:', slot);
        // Handle slot selection
    };

    const handleAddAppointment = (doctorId: string, timeSlot: string, date: string) => {
        console.log('Add appointment for', doctorId, 'at', timeSlot, 'on', date);
        // Navigate to new appointment page with pre-filled data
        navigate('/admin/new-appointment', {
            state: { doctorId, timeSlot, date }
        });
    };

    const totalPages = 5; // Mock pagination

    return (
        <main className="max-w-full mx-auto p-6 space-y-6">
            {/* Header Section */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-strong">Appointment Calendar</h1>
                    <p className="text-secondary mt-1">View and manage appointments across day, week, and month views</p>
                </div>

                <div className="flex items-center gap-4">
                    {/* Action Buttons */}
                    <Button variant="outline" className="flex items-center gap-2">
                        <Bell className="w-4 h-4" />
                        Send Reminders
                    </Button>

                    <Button
                        className="flex items-center gap-2 bg-primary hover:bg-primary/90"
                        onClick={() => navigate('/admin/appointments')}
                    >
                        <User className="w-4 h-4" />
                        View All Appointments
                    </Button>
                </div>
            </div>

            {/* Appointment Slots Component */}
            <AppointmentSlots
                doctors={doctors}
                services={services}
                slots={slots}
                holidays={holidays}
                selectedDate={selectedDate}
                onDateChange={setSelectedDate}
                onSlotSelect={handleSlotSelect}
                onAddAppointment={handleAddAppointment}
                showFilters={true}
                showDateSelector={true}
                showSearch={false}
                compact={false}
                view={calendarView}
                onViewChange={setCalendarView}
            />
        </main>
    );
}