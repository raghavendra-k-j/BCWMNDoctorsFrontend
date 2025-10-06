import React from "react";
import { Button } from "@/ui/components/button";
import { Avatar } from "@/ui/components/avatar";
import { Calendar, Clock, Filter, ChevronLeft, ChevronRight, Search, Plus, Check, ArrowRight } from "lucide-react";

interface Doctor {
    id: string;
    name: string;
    specialty: string;
    avatar: string;
    services: string[];
}

interface TimeSlot {
    time: string;
    available: boolean;
    doctorId: string;
}

interface SlotSelectionProps {
    onSlotSelect: (slot: TimeSlot & { date: string }) => void;
    doctors: Doctor[];
    selectedSlot?: TimeSlot & { date: string };
    onNext?: () => void;
}

function DateSelector({ selectedDate, onDateChange }: {
    selectedDate: Date;
    onDateChange: (date: Date) => void;
}) {
    const formatDate = (date: Date) => {
        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric'
        });
    };

    const navigateDate = (direction: 'prev' | 'next') => {
        const newDate = new Date(selectedDate);
        newDate.setDate(newDate.getDate() + (direction === 'next' ? 1 : -1));
        onDateChange(newDate);
    };

    return (
        <div className="flex items-center gap-2">
            <Button
                variant="outline"
                size="sm"
                onClick={() => navigateDate('prev')}
                className="flex items-center gap-2"
            >
                <ChevronLeft className="w-4 h-4" />
            </Button>

            <div className="flex items-center gap-2 px-3 py-2 border border-secondary rounded-lg">
                <Calendar className="w-4 h-4 text-secondary" />
                <span className="text-sm font-medium text-strong">{formatDate(selectedDate)}</span>
            </div>

            <Button
                variant="outline"
                size="sm"
                onClick={() => navigateDate('next')}
                className="flex items-center gap-2"
            >
                <ChevronRight className="w-4 h-4" />
            </Button>
        </div>
    );
}

function DoctorRow({ doctor, availability, timeSlots, onSlotSelect, selectedSlot }: {
    doctor: Doctor;
    availability: TimeSlot[];
    timeSlots: string[];
    onSlotSelect: (slot: TimeSlot & { date: string }) => void;
    selectedSlot?: TimeSlot & { date: string };
}) {
    const getSlotForTime = (timeSlot: string): TimeSlot | null => {
        return availability.find(slot => slot.time === timeSlot + ' AM' || slot.time === timeSlot + ' PM') || null;
    };

    const isSlotSelected = (slot: TimeSlot | null, doctorId: string) => {
        if (!slot || !selectedSlot) return false;
        return selectedSlot.doctorId === doctorId && 
               selectedSlot.time === slot.time;
    };

    return (
        <div className="border border-secondary rounded-lg mb-3 bg-surface overflow-hidden">
            <div className="grid grid-cols-12 gap-0">
                {/* Doctor Info Column */}
                <div className="col-span-3 p-4 border-r border-secondary">
                    <div className="flex items-center gap-3">
                        <Avatar
                            id={doctor.id}
                            name={doctor.name}
                            sizeClass="w-10 h-10"
                            textSizeClass="text-sm"
                        />
                        <div className="min-w-0 flex-1">
                            <h3 className="font-semibold text-strong truncate">{doctor.name}</h3>
                            <p className="text-sm text-secondary truncate">{doctor.specialty}</p>
                        </div>
                    </div>
                </div>

                {/* Time Slots Columns */}
                <div className="col-span-9 grid grid-cols-9 gap-0">
                    {timeSlots.map((timeSlot, index) => {
                        const slot = getSlotForTime(timeSlot);
                        const isSelected = isSlotSelected(slot, doctor.id);
                        return (
                            <div
                                key={timeSlot}
                                className="p-3 text-center border-r border-secondary last:border-r-0 min-h-[80px] flex items-center justify-center"
                            >
                                {slot ? (
                                    <button
                                        onClick={() => {
                                            if (slot.available) {
                                                const selectedDate = new Date().toISOString().split('T')[0];
                                                onSlotSelect({ ...slot, date: selectedDate });
                                            }
                                        }}
                                        disabled={!slot.available}
                                        className={`w-full h-full rounded-lg text-center transition-all p-2 ${
                                            !slot.available
                                                ? 'bg-neutral-50 cursor-not-allowed text-neutral-400'
                                                : isSelected
                                                ? 'bg-primary text-white border-2 border-primary'
                                                : 'hover:bg-primary/10 hover:text-primary border border-secondary'
                                        }`}
                                    >
                                        {isSelected && (
                                            <Check className="w-4 h-4 mx-auto mb-1" />
                                        )}
                                        {!isSelected && (
                                            <Clock className="w-4 h-4 mx-auto mb-1" />
                                        )}
                                        <div className="text-xs font-medium">
                                            {isSelected ? 'Selected' : slot.available ? 'Available' : 'Booked'}
                                        </div>
                                    </button>
                                ) : (
                                    <div className="w-full h-full bg-neutral-50 rounded-lg flex items-center justify-center">
                                        <span className="text-xs text-neutral-400">-</span>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

export function SlotSelection({ onSlotSelect, doctors, selectedSlot, onNext }: SlotSelectionProps) {
    const [selectedDate, setSelectedDate] = React.useState(new Date());
    const [searchQuery, setSearchQuery] = React.useState('');
    const [selectedService, setSelectedService] = React.useState<string>('all');
    const [internalSelectedSlot, setInternalSelectedSlot] = React.useState<(TimeSlot & { date: string }) | undefined>(selectedSlot);

    const timeSlots = [
        "9:00", "10:00", "11:00", "12:00", "1:00", "2:00", "3:00", "4:00", "5:00"
    ];

    const services = [
        { id: 'all', name: 'All Services' },
        { id: 'cardiology', name: 'Cardiology' },
        { id: 'dermatology', name: 'Dermatology' },
        { id: 'dentistry', name: 'Dentistry' },
        { id: 'orthopedics', name: 'Orthopedics' },
        { id: 'pediatrics', name: 'Pediatrics' },
    ];

    // Mock availability data - in real app this would come from API
    const getDoctorAvailability = (doctorId: string, date: Date): TimeSlot[] => {
        const dateStr = date.toISOString().split('T')[0];
        // Mock some unavailable slots
        const unavailableSlots = ['10:00', '12:00', '3:00'];
        return timeSlots.map(time => {
            const hour = parseInt(time.split(':')[0]);
            const period = hour < 12 || hour === 12 ? ' AM' : ' PM';
            const displayHour = hour > 12 ? hour - 12 : hour;
            return {
                time: `${displayHour}:00${period}`,
                available: !unavailableSlots.includes(time),
                doctorId
            };
        });
    };

    const filteredDoctors = doctors.filter(doctor => {
        const matchesSearch = doctor.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            doctor.specialty.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesService = selectedService === 'all' || doctor.services.includes(selectedService);
        return matchesSearch && matchesService;
    });

    const handleSlotSelect = (slot: TimeSlot & { date: string }) => {
        setInternalSelectedSlot(slot);
        onSlotSelect(slot);
    };

    const handleNext = () => {
        if (internalSelectedSlot && onNext) {
            onNext();
        }
    };

    return (
        <div className="space-y-6">
            <div className="text-center">
                <h2 className="text-2xl font-bold text-strong mb-2">Select Time Slot</h2>
                <p className="text-secondary">Choose an available time slot for the appointment</p>
            </div>

            {/* Filters and Date */}
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                <div className="flex flex-col sm:flex-row gap-4">
                    {/* Service Filter */}
                    <div className="flex items-center gap-2">
                        <Filter className="w-4 h-4 text-secondary" />
                        <select
                            value={selectedService}
                            onChange={(e) => setSelectedService(e.target.value)}
                            className="px-3 py-2 border border-secondary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                        >
                            {services.map(service => (
                                <option key={service.id} value={service.id}>
                                    {service.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Search */}
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Search doctors..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10 pr-4 py-2 border border-secondary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                        />
                    </div>
                </div>

                {/* Date Selector */}
                <DateSelector
                    selectedDate={selectedDate}
                    onDateChange={setSelectedDate}
                />
            </div>

            {/* Selected Slot Indicator */}
            {internalSelectedSlot && (
                <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                            <Check className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <div className="text-sm font-semibold text-primary">Selected Slot</div>
                            <div className="text-sm text-secondary">
                                {internalSelectedSlot.time} on {selectedDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                            </div>
                        </div>
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                            setInternalSelectedSlot(undefined);
                        }}
                    >
                        Change
                    </Button>
                </div>
            )}

            {/* Time Slots Header */}
            <div className="grid grid-cols-12 gap-0 mb-4">
                <div className="col-span-3 p-4">
                    <h3 className="font-semibold text-strong">Doctor</h3>
                </div>
                <div className="col-span-9 grid grid-cols-9 gap-0">
                    {timeSlots.map((time, index) => (
                        <div key={index} className="p-3 text-center border-l border-secondary first:border-l-0">
                            <span className="text-sm font-medium text-secondary">{time}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Doctors and Slots */}
            <div className="space-y-3">
                {filteredDoctors.map((doctor) => (
                    <DoctorRow
                        key={doctor.id}
                        doctor={doctor}
                        availability={getDoctorAvailability(doctor.id, selectedDate)}
                        timeSlots={timeSlots}
                        onSlotSelect={handleSlotSelect}
                        selectedSlot={internalSelectedSlot}
                    />
                ))}
            </div>

            {filteredDoctors.length === 0 && (
                <div className="text-center py-8">
                    <p className="text-secondary">No doctors found matching your criteria.</p>
                </div>
            )}

            {/* Next Button */}
            <div className="flex justify-end pt-6 border-t border-secondary">
                <Button
                    onClick={handleNext}
                    disabled={!internalSelectedSlot}
                    className="flex items-center gap-2"
                >
                    Next
                    <ArrowRight className="w-4 h-4" />
                </Button>
            </div>
        </div>
    );
}