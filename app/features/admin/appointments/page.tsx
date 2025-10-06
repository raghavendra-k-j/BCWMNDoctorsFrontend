import React from "react";
import { useNavigate } from "react-router";
import { AppointmentsContext } from "./context";
import { AppointmentsStore } from "./store";
import { Button } from "@/ui/components/button";
import { Calendar, Clock, User, Search, Plus, Filter, List, Grid3X3 } from "lucide-react";
import { AppointmentSlots } from "@/features/appointments/slots-view";
import type { Doctor, Service, TimeSlot, Holiday } from "@/features/appointments/slots-view/exports";
import { SlotStatus } from "@/features/appointments/slots-view/exports";

type ViewType = 'list' | 'slots';

export default function AppointmentsPage() {
    const navigate = useNavigate();
    const storeRef = React.useRef<AppointmentsStore | null>(null);
    const [activeView, setActiveView] = React.useState<ViewType>('list');
    const [selectedDate, setSelectedDate] = React.useState(new Date());
    const [currentPage, setCurrentPage] = React.useState(1);
    const [searchQuery, setSearchQuery] = React.useState("");

    if (!storeRef.current) {
        storeRef.current = new AppointmentsStore();
    }

    // Mock data for demonstration
    const appointments = [
        {
            id: "1",
            patientName: "John Doe",
            doctorName: "Dr. Smith",
            date: "2025-10-06",
            time: "10:00 AM",
            status: "confirmed",
            type: "consultation"
        },
        {
            id: "2",
            patientName: "Jane Smith",
            doctorName: "Dr. Johnson",
            date: "2025-10-06",
            time: "11:30 AM",
            status: "pending",
            type: "follow-up"
        },
        {
            id: "3",
            patientName: "Bob Wilson",
            doctorName: "Dr. Brown",
            date: "2025-10-07",
            time: "2:00 PM",
            status: "completed",
            type: "check-up"
        }
    ];

    // Mock data for slots view
    const doctors: Doctor[] = [
        { id: '1', name: 'Dr. Smith', specialty: 'Cardiology', avatar: '', services: ['cardiology'] },
        { id: '2', name: 'Dr. Johnson', specialty: 'Dermatology', avatar: '', services: ['dermatology'] },
        { id: '3', name: 'Dr. Brown', specialty: 'Orthopedics', avatar: '', services: ['orthopedics'] },
    ];

    const services: Service[] = [
        { id: 'cardiology', name: 'Cardiology', description: 'Heart and cardiovascular care' },
        { id: 'dermatology', name: 'Dermatology', description: 'Skin care and treatment' },
        { id: 'orthopedics', name: 'Orthopedics', description: 'Bone and joint care' },
    ];

    const holidays: Holiday[] = [];

    // Generate mock slots data
    const slots: TimeSlot[] = [];
    doctors.forEach(doctor => {
        const timeSlots = ['9:00 AM', '10:00 AM', '11:00 AM', '2:00 PM', '3:00 PM', '4:00 PM'];
        timeSlots.forEach(time => {
            slots.push({
                time,
                status: Math.random() > 0.3 ? SlotStatus.FREE : SlotStatus.BUSY,
                doctorId: doctor.id,
                date: selectedDate.toISOString().split('T')[0],
                booking: Math.random() > 0.7 ? {
                    id: Math.random().toString(),
                    patientName: 'John Doe',
                    purpose: 'Consultation',
                    appointmentStatus: 'registered' as const
                } : undefined
            });
        });
    });

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'confirmed': return 'bg-green-100 text-green-800';
            case 'pending': return 'bg-yellow-100 text-yellow-800';
            case 'completed': return 'bg-blue-100 text-blue-800';
            case 'cancelled': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const handleSlotSelect = (slot: TimeSlot) => {
        console.log('Selected slot:', slot);
    };

    const handleAddAppointment = (doctorId: string, timeSlot: string) => {
        console.log('Add appointment for', doctorId, 'at', timeSlot);
        navigate('/admin/new-appointment', {
            state: { doctorId, timeSlot, date: selectedDate.toISOString().split('T')[0] }
        });
    };

    const totalPages = 5;

    const renderListView = () => (
        <>
            {/* Search Bar */}
            <div className="relative mb-6">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary w-4 h-4" />
                <input
                    type="text"
                    placeholder="Search appointments..."
                    className="w-full pl-10 pr-4 py-3 border border-secondary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
            </div>

            {/* Appointments List */}
            <div className="bg-white rounded-lg border border-secondary overflow-hidden">
                <div className="px-6 py-4 border-b border-secondary">
                    <h2 className="text-lg font-semibold text-strong">Appointments</h2>
                </div>

                <div className="divide-y divide-secondary">
                    {appointments.map((appointment) => (
                        <div key={appointment.id} className="p-6 hover:bg-gray-50 transition-colors">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="flex items-center gap-3">
                                        <User className="w-10 h-10 text-secondary" />
                                        <div>
                                            <h3 className="font-semibold text-strong">{appointment.patientName}</h3>
                                            <p className="text-secondary text-sm">{appointment.doctorName}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4 text-sm text-secondary">
                                        <div className="flex items-center gap-2">
                                            <Calendar className="w-4 h-4" />
                                            {appointment.date}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Clock className="w-4 h-4" />
                                            {appointment.time}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(appointment.status)}`}>
                                        {appointment.status}
                                    </span>
                                    <span className="text-secondary text-sm">{appointment.type}</span>
                                    <Button variant="outline" size="sm">
                                        View Details
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {appointments.length === 0 && (
                    <div className="p-12 text-center">
                        <Calendar className="w-12 h-12 text-secondary mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-strong mb-2">No appointments found</h3>
                        <p className="text-secondary">There are no appointments scheduled yet.</p>
                    </div>
                )}
            </div>
        </>
    );

    const renderSlotsView = () => (
        <div className="space-y-6">
            {/* Date Selector and Search for Slots View */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 px-3 py-2 border border-secondary rounded-lg">
                        <Calendar className="w-4 h-4 text-secondary" />
                        <span className="text-sm font-medium text-strong">
                            {selectedDate.toLocaleDateString('en-US', {
                                weekday: 'short',
                                month: 'short',
                                day: 'numeric'
                            })}
                        </span>
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            const newDate = new Date(selectedDate);
                            newDate.setDate(newDate.getDate() - 1);
                            setSelectedDate(newDate);
                        }}
                    >
                        ← Previous
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            const newDate = new Date(selectedDate);
                            newDate.setDate(newDate.getDate() + 1);
                            setSelectedDate(newDate);
                        }}
                    >
                        Next →
                    </Button>
                </div>

                <div className="flex items-center gap-4">
                    <Button variant="outline" className="flex items-center gap-2">
                        <Filter className="w-4 h-4" />
                        Filter
                    </Button>
                </div>
            </div>

            {/* Search Bar for Slots View */}
            <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary w-4 h-4" />
                <input
                    type="text"
                    placeholder="Search doctors or services..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border border-secondary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                />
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
                showDateSelector={false} // We have our own date selector above
                showSearch={false} // We have our own search above
                compact={false}
            />
        </div>
    );

    return (
        <AppointmentsContext.Provider value={storeRef.current}>
            <main className="max-w-7xl mx-auto p-6 space-y-6">
                {/* Header Section */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-strong">All Appointments</h1>
                        <p className="text-secondary mt-1">View and manage all appointments</p>
                    </div>

                    <div className="flex items-center gap-4">
                        <Button variant="outline" className="flex items-center gap-2">
                            <Filter className="w-4 h-4" />
                            Filter
                        </Button>

                        <Button
                            className="flex items-center gap-2 bg-primary hover:bg-primary/90"
                            onClick={() => navigate('/admin/new-appointment')}
                        >
                            <Plus className="w-4 h-4" />
                            New Appointment
                        </Button>
                    </div>
                </div>

                {/* View Toggle Tabs */}
                <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-lg w-fit">
                    <button
                        onClick={() => setActiveView('list')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                            activeView === 'list'
                                ? 'bg-white text-primary shadow-sm'
                                : 'text-gray-600 hover:text-gray-900'
                        }`}
                    >
                        <List className="w-4 h-4" />
                        List View
                    </button>
                    <button
                        onClick={() => setActiveView('slots')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                            activeView === 'slots'
                                ? 'bg-white text-primary shadow-sm'
                                : 'text-gray-600 hover:text-gray-900'
                        }`}
                    >
                        <Grid3X3 className="w-4 h-4" />
                        Availability Slots
                    </button>
                </div>

                {/* Content based on active view */}
                {activeView === 'list' ? renderListView() : renderSlotsView()}

                {/* Pagination (only for list view) */}
                {activeView === 'list' && (
                    <div className="flex items-center justify-between pt-6">
                        <div className="text-sm text-secondary">
                            Showing page {currentPage} of {totalPages}
                        </div>

                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                                disabled={currentPage === 1}
                            >
                                Previous
                            </Button>

                            {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                                <Button
                                    key={page}
                                    variant={page === currentPage ? "default" : "outline"}
                                    size="sm"
                                    onClick={() => setCurrentPage(page)}
                                    className="w-8 h-8 p-0"
                                >
                                    {page}
                                </Button>
                            ))}

                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                                disabled={currentPage === totalPages}
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                )}
            </main>
        </AppointmentsContext.Provider>
    );
}