import React from "react";
import { Avatar } from "@/ui/components/avatar";
import { Button } from "@/ui/components/button";
import {
    Calendar,
    Clock,
    Search,
    Filter,
    ChevronLeft,
    ChevronRight,
    Plus,
    X,
    Check,
    Settings,
    ChevronUp,
    ChevronDown,
    LayoutGrid,
    Rows3,
    Table
} from "lucide-react";
import { NotionCalendarView } from "./calendar-view";
import type {
    Doctor,
    TimeSlot,
    Service,
    AppointmentSlotsFilter,
    AppointmentSlotsProps,
    CalendarView
} from "./types";

export function AppointmentSlots({
    doctors,
    services,
    slots,
    holidays,
    selectedDate,
    onDateChange,
    onSlotSelect,
    onAddAppointment,
    className = "",
    showFilters = true,
    showDateSelector = true,
    showSearch = true,
    timeSlots = ["9:00", "10:00", "11:00", "12:00", "1:00", "2:00", "3:00", "4:00", "5:00"],
    compact = false,
    view = 'day',
    onViewChange
}: AppointmentSlotsProps) {
    const [currentView, setCurrentView] = React.useState<CalendarView>(view);
    const [filters, setFilters] = React.useState<AppointmentSlotsFilter>({
        searchQuery: '',
        selectedServices: [],
        selectedDoctors: [],
        dateRange: {
            start: selectedDate,
            end: selectedDate
        },
        timeRange: {
            start: '9:00',
            end: '17:00'
        },
        showAdvancedFilters: false
    });

    // Update filters when selectedDate changes
    React.useEffect(() => {
        setFilters(prev => ({
            ...prev,
            dateRange: {
                start: selectedDate,
                end: selectedDate
            }
        }));
    }, [selectedDate]);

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

    const toggleService = (serviceId: string) => {
        setFilters(prev => ({
            ...prev,
            selectedServices: prev.selectedServices.includes(serviceId)
                ? prev.selectedServices.filter(id => id !== serviceId)
                : [...prev.selectedServices, serviceId]
        }));
    };

    const toggleDoctor = (doctorId: string) => {
        setFilters(prev => ({
            ...prev,
            selectedDoctors: prev.selectedDoctors.includes(doctorId)
                ? prev.selectedDoctors.filter(id => id !== doctorId)
                : [...prev.selectedDoctors, doctorId]
        }));
    };

    const clearFilters = () => {
        setFilters({
            searchQuery: '',
            selectedServices: [],
            selectedDoctors: [],
            dateRange: {
                start: selectedDate,
                end: selectedDate
            },
            timeRange: {
                start: '9:00',
                end: '17:00'
            },
            showAdvancedFilters: false
        });
    };

    const getFilteredDoctors = () => {
        let filtered = doctors;

        // Search filter
        if (filters.searchQuery) {
            const query = filters.searchQuery.toLowerCase();
            filtered = filtered.filter(doctor =>
                doctor.name.toLowerCase().includes(query) ||
                doctor.specialty.toLowerCase().includes(query)
            );
        }

        // Service filter
        if (filters.selectedServices.length > 0) {
            filtered = filtered.filter(doctor =>
                filters.selectedServices.some(serviceId =>
                    doctor.services.includes(serviceId)
                )
            );
        }

        // Doctor filter
        if (filters.selectedDoctors.length > 0) {
            filtered = filtered.filter(doctor =>
                filters.selectedDoctors.includes(doctor.id)
            );
        }

        return filtered;
    };

    const getSlotsForDoctor = (doctorId: string) => {
        return slots.filter(slot =>
            slot.doctorId === doctorId &&
            slot.date === selectedDate.toISOString().split('T')[0] &&
            slot.time >= filters.timeRange.start &&
            slot.time <= filters.timeRange.end
        );
    };

    const getSlotForTime = (doctorId: string, time: string) => {
        return slots.find(slot =>
            slot.doctorId === doctorId &&
            slot.time === time &&
            slot.date === selectedDate.toISOString().split('T')[0]
        );
    };

    const filteredDoctors = getFilteredDoctors();

    const handleViewChange = (newView: CalendarView) => {
        setCurrentView(newView);
        onViewChange?.(newView);
    };

    const ViewSwitcher = () => (
        <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
            <button
                onClick={() => handleViewChange('day')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
                    currentView === 'day'
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                }`}
            >
                <Rows3 className="w-4 h-4" />
                Day
            </button>
            <button
                onClick={() => handleViewChange('week')}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
                    currentView === 'week'
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                }`}
            >
                <Table className="w-4 h-4" />
                Week
            </button>
        </div>
    );

    const StatusBadge = ({ status }: { status: 'completed' | 'registered' | 'vital_sign_required' | 'unavailable' }) => {
        const getStatusConfig = (status: 'completed' | 'registered' | 'vital_sign_required' | 'unavailable') => {
            switch (status) {
                case 'completed':
                    return { label: 'Completed', color: 'bg-success/10 text-success border-success/20' };
                case 'registered':
                    return { label: 'Registered', color: 'bg-primary/10 text-primary border-primary/20' };
                case 'vital_sign_required':
                    return { label: 'Vital Sign Required', color: 'bg-warning/10 text-warning border-warning/20' };
                case 'unavailable':
                    return { label: 'Not Available', color: 'bg-neutral-100 text-secondary border-neutral-200' };
                default:
                    return { label: status, color: 'bg-neutral-100 text-secondary border-neutral-200' };
            }
        };

        const config = getStatusConfig(status);
        return (
            <span className={`px-2 py-1 text-xs font-medium rounded border ${config.color}`}>
                {config.label}
            </span>
        );
    };

    // Old cell component - no longer used, kept for reference
    // NotionCalendarView handles all rendering now
    const AppointmentCell = ({ slot, timeSlot }: { slot?: TimeSlot; timeSlot: string }) => {
        if (!slot || !slot.booking) {
            return (
                <div className={`p-2 text-center border-r border-secondary last:border-r-0 min-h-[${compact ? '60' : '80'}px] flex items-center justify-center`}>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onAddAppointment?.(slot?.doctorId || '', timeSlot, selectedDate.toISOString().split('T')[0])}
                        className="w-6 h-6 p-0 rounded-full hover:bg-primary/10"
                    >
                        <Plus className="w-3 h-3" />
                    </Button>
                </div>
            );
        }

        // Old code - booking structure has changed
        // if (slot.booking.type === 'break') { ... }

        return (
            <div
                className={`p-2 border-r border-secondary last:border-r-0 min-h-[${compact ? '60' : '80'}px] hover:bg-neutral-50 transition-colors cursor-pointer ${onSlotSelect ? 'cursor-pointer' : ''}`}
                onClick={() => onSlotSelect?.(slot)}
            >
                <div className="space-y-1">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-strong truncate">{slot.booking.patientName}</span>
                        {/* <StatusBadge status={slot.booking.appointmentStatus} /> */}
                    </div>
                    <div className="text-xs text-secondary truncate">
                        {slot.booking.purpose}
                    </div>
                </div>
            </div>
        );
    };

    // Old DoctorRow component - no longer used
    const DoctorRow = ({ doctor }: { doctor: Doctor }) => {
        const doctorSlots = getSlotsForDoctor(doctor.id);
        // Old code: slot.booking.type no longer exists
        const todayAppointments = doctorSlots.filter(slot => slot.booking).length;

        return (
            <div className="border border-secondary rounded-lg mb-3 bg-surface overflow-hidden">
                <div className={`grid ${compact ? 'grid-cols-8' : 'grid-cols-12'} gap-0`}>
                    {/* Doctor Info Column */}
                    <div className={`${compact ? 'col-span-2' : 'col-span-3'} p-3 border-r border-secondary`}>
                        <div className="flex items-center gap-2">
                            <Avatar
                                id={doctor.id}
                                name={doctor.name}
                                sizeClass={compact ? "w-8 h-8" : "w-10 h-10"}
                                textSizeClass="text-xs"
                            />
                            <div className="min-w-0 flex-1">
                                <h3 className={`font-semibold text-strong truncate ${compact ? 'text-sm' : ''}`}>{doctor.name}</h3>
                                <p className={`text-secondary truncate ${compact ? 'text-xs' : 'text-sm'}`}>{doctor.specialty}</p>
                                {!compact && (
                                    <div className="flex items-center gap-1 mt-1">
                                        <Clock className="w-3 h-3 text-secondary" />
                                        <span className="text-xs text-secondary">{todayAppointments} appointments</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Time Slots Columns */}
                    <div className={`${compact ? 'col-span-6' : 'col-span-9'} grid ${compact ? 'grid-cols-6' : 'grid-cols-9'} gap-0`}>
                        {timeSlots.map((timeSlot) => {
                            const slot = getSlotForTime(doctor.id, timeSlot);
                            return (
                                <AppointmentCell
                                    key={timeSlot}
                                    slot={slot}
                                    timeSlot={timeSlot}
                                />
                            );
                        })}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className={`space-y-4 ${className}`}>
            {/* View Switcher and Date Navigation */}
            <div className="flex items-center justify-between">
                <ViewSwitcher />
                
                {showDateSelector && (
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigateDate('prev')}
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </Button>

                        <div className="flex items-center gap-2 px-4 py-2 border border-secondary rounded-lg min-w-[200px] justify-center">
                            <Calendar className="w-4 h-4 text-secondary" />
                            <span className="text-sm font-medium text-strong">
                                {currentView === 'day' && formatDate(selectedDate)}
                                {currentView === 'week' && `Week of ${formatDate(selectedDate)}`}
                            </span>
                        </div>

                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigateDate('next')}
                        >
                            <ChevronRight className="w-4 h-4" />
                        </Button>

                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onDateChange(new Date())}
                        >
                            Today
                        </Button>
                    </div>
                )}
            </div>

            {/* Calendar View */}
            <NotionCalendarView
                view={currentView}
                doctors={filteredDoctors}
                slots={slots}
                holidays={holidays}
                selectedDate={selectedDate}
                onDateChange={onDateChange}
                onSlotSelect={onSlotSelect}
                onAddAppointment={onAddAppointment}
            />

            {/* Filters Section */}
            {showFilters && (
                <div className="bg-surface border border-secondary rounded-lg p-4 space-y-4">
                    <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-strong flex items-center gap-2">
                            <Filter className="w-4 h-4" />
                            Filters
                        </h3>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setFilters(prev => ({ ...prev, showAdvancedFilters: !prev.showAdvancedFilters }))}
                            className="text-sm"
                        >
                            {filters.showAdvancedFilters ? 'Hide' : 'Show'} Advanced
                            {filters.showAdvancedFilters ? <ChevronUp className="w-4 h-4 ml-1" /> : <ChevronDown className="w-4 h-4 ml-1" />}
                        </Button>
                    </div>

                    {/* Basic Filters */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Search */}
                        {showSearch && (
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary w-4 h-4" />
                                <input
                                    type="text"
                                    placeholder="Search doctors..."
                                    value={filters.searchQuery}
                                    onChange={(e) => setFilters(prev => ({ ...prev, searchQuery: e.target.value }))}
                                    className="w-full pl-10 pr-4 py-2 border border-secondary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm"
                                />
                            </div>
                        )}

                        {/* Date Selector */}
                        {showDateSelector && (
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => navigateDate('prev')}
                                    className="flex items-center gap-2"
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                </Button>

                                <div className="flex items-center gap-2 px-3 py-2 border border-secondary rounded-lg flex-1 justify-center">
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
                        )}

                        {/* Clear Filters */}
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={clearFilters}
                                className="flex items-center gap-2"
                            >
                                <X className="w-4 h-4" />
                                Clear Filters
                            </Button>
                        </div>
                    </div>

                    {/* Advanced Filters */}
                    {filters.showAdvancedFilters && (
                        <div className="border-t border-secondary pt-4 space-y-4">
                            {/* Services Filter */}
                            <div>
                                <label className="block text-sm font-medium text-strong mb-2">Services</label>
                                <div className="flex flex-wrap gap-2">
                                    {services.map((service) => (
                                        <button
                                            key={service.id}
                                            onClick={() => toggleService(service.id)}
                                            className={`px-3 py-1 text-sm rounded-full border transition-colors ${
                                                filters.selectedServices.includes(service.id)
                                                    ? 'bg-primary text-white border-primary'
                                                    : 'bg-neutral-50 text-secondary border-secondary hover:border-primary/50'
                                            }`}
                                        >
                                            {service.name}
                                            {filters.selectedServices.includes(service.id) && (
                                                <Check className="w-3 h-3 ml-1 inline" />
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Doctors Filter */}
                            <div>
                                <label className="block text-sm font-medium text-strong mb-2">Doctors</label>
                                <div className="flex flex-wrap gap-2">
                                    {doctors.map((doctor) => (
                                        <button
                                            key={doctor.id}
                                            onClick={() => toggleDoctor(doctor.id)}
                                            className={`px-3 py-1 text-sm rounded-full border transition-colors ${
                                                filters.selectedDoctors.includes(doctor.id)
                                                    ? 'bg-primary text-white border-primary'
                                                    : 'bg-neutral-50 text-secondary border-secondary hover:border-primary/50'
                                            }`}
                                        >
                                            {doctor.name}
                                            {filters.selectedDoctors.includes(doctor.id) && (
                                                <Check className="w-3 h-3 ml-1 inline" />
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Time Range Filter */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-strong mb-2">Start Time</label>
                                    <select
                                        value={filters.timeRange.start}
                                        onChange={(e) => setFilters(prev => ({
                                            ...prev,
                                            timeRange: { ...prev.timeRange, start: e.target.value }
                                        }))}
                                        className="w-full px-3 py-2 border border-secondary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm"
                                    >
                                        {timeSlots.map(time => (
                                            <option key={time} value={time}>{time}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-strong mb-2">End Time</label>
                                    <select
                                        value={filters.timeRange.end}
                                        onChange={(e) => setFilters(prev => ({
                                            ...prev,
                                            timeRange: { ...prev.timeRange, end: e.target.value }
                                        }))}
                                        className="w-full px-3 py-2 border border-secondary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary text-sm"
                                    >
                                        {timeSlots.map(time => (
                                            <option key={time} value={time}>{time}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Results Summary */}
            <div className="text-sm text-secondary text-center">
                Showing {filteredDoctors.length} of {doctors.length} doctors
            </div>
        </div>
    );
}