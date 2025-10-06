import React from "react";
import { AppointmentSlots } from "./index";
import type { Doctor, TimeSlot, Service, Holiday } from "./types";
import { SlotStatus } from "./types";

export default function SlotsViewPage() {
    const [selectedDate, setSelectedDate] = React.useState(new Date());

    // Mock data - in real app this would come from API
    const doctors: Doctor[] = [
        { id: '1', name: 'Dr. Sarah Johnson', specialty: 'Cardiology', avatar: '', services: ['cardiology'] },
        { id: '2', name: 'Dr. Michael Chen', specialty: 'Dermatology', avatar: '', services: ['dermatology'] },
        { id: '3', name: 'Dr. Emily Davis', specialty: 'Dentistry', avatar: '', services: ['dentistry'] },
        { id: '4', name: 'Dr. Robert Wilson', specialty: 'Orthopedics', avatar: '', services: ['orthopedics'] },
        { id: '5', name: 'Dr. Lisa Anderson', specialty: 'Pediatrics', avatar: '', services: ['pediatrics'] },
        { id: '6', name: 'Dr. James Brown', specialty: 'Cardiology', avatar: '', services: ['cardiology'] },
        { id: '7', name: 'Dr. Maria Garcia', specialty: 'Dermatology', avatar: '', services: ['dermatology'] },
        { id: '8', name: 'Dr. David Lee', specialty: 'Dentistry', avatar: '', services: ['dentistry'] },
        { id: '9', name: 'Dr. Jennifer White', specialty: 'Orthopedics', avatar: '', services: ['orthopedics'] },
        { id: '10', name: 'Dr. Thomas Miller', specialty: 'Pediatrics', avatar: '', services: ['pediatrics'] },
    ];

    const services: Service[] = [
        { id: 'cardiology', name: 'Cardiology', description: 'Heart and cardiovascular care' },
        { id: 'dermatology', name: 'Dermatology', description: 'Skin care and treatment' },
        { id: 'dentistry', name: 'Dentistry', description: 'Dental care and procedures' },
        { id: 'orthopedics', name: 'Orthopedics', description: 'Bone and joint care' },
        { id: 'pediatrics', name: 'Pediatrics', description: 'Child healthcare' },
    ];

    const holidays: Holiday[] = [];

    // Generate mock slots for the selected date
    const generateMockSlots = (): TimeSlot[] => {
        const slots: TimeSlot[] = [];
        const timeSlots = ["9:00", "10:00", "11:00", "12:00", "1:00", "2:00", "3:00", "4:00", "5:00"];
        const dateStr = selectedDate.toISOString().split('T')[0];

        doctors.forEach(doctor => {
            timeSlots.forEach(time => {
                // Mock some bookings
                const hasBooking = Math.random() > 0.7;
                const slot: TimeSlot = {
                    time,
                    status: hasBooking ? SlotStatus.BUSY : SlotStatus.FREE,
                    doctorId: doctor.id,
                    date: dateStr
                };

                if (hasBooking) {
                    slot.booking = {
                        id: `${doctor.id}-${time}-booking`,
                        patientName: ['John Smith', 'Sarah Johnson', 'Mike Davis', 'Emma Wilson'][Math.floor(Math.random() * 4)],
                        purpose: ['General Checkup', 'Consultation', 'Follow-up'][Math.floor(Math.random() * 3)],
                        appointmentStatus: ['completed', 'registered', 'vital_sign_required'][Math.floor(Math.random() * 3)] as any
                    };
                }

                slots.push(slot);
            });
        });

        return slots;
    };

    const slots = generateMockSlots();

    const handleSlotSelect = (slot: TimeSlot) => {
        console.log('Selected slot:', slot);
        // Handle slot selection
    };

    const handleAddAppointment = (doctorId: string, timeSlot: string) => {
        console.log('Add appointment for doctor:', doctorId, 'at time:', timeSlot);
        // Handle adding appointment
    };

    return (
        <div className="max-w-7xl mx-auto p-6">
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-strong mb-2">Appointment Slots</h1>
                <p className="text-secondary">View and manage doctor availability and appointments</p>
            </div>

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
                showSearch={true}
                compact={false}
            />
        </div>
    );
}