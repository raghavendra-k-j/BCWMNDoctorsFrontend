import React from "react";
import { observer } from "mobx-react-lite";
import { MyAppointmentsContext } from "./context";
import { MyAppointmentsStore, type Appointment, type TimeFilter, type AppointmentStatus } from "./store";
import { Button } from "@/ui/components/button";
import { Calendar, Clock, User, Search, Filter, Phone, Mail, FileText, Stethoscope, DollarSign, CheckCircle, XCircle, AlertCircle, PlayCircle } from "lucide-react";

const MyAppointmentsPage = observer(() => {
    const storeRef = React.useRef<MyAppointmentsStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new MyAppointmentsStore();
    }

    const store = storeRef.current;

    const timeFilterOptions: { value: TimeFilter; label: string }[] = [
        { value: 'today', label: 'Today' },
        { value: 'yesterday', label: 'Yesterday' },
        { value: 'this-week', label: 'This Week' },
        { value: 'this-month', label: 'This Month' },
        { value: 'last-month', label: 'Last Month' },
        { value: 'all', label: 'All Time' }
    ];

    const statusFilterOptions: { value: AppointmentStatus | 'all'; label: string }[] = [
        { value: 'all', label: 'All Status' },
        { value: 'scheduled', label: 'Scheduled' },
        { value: 'confirmed', label: 'Confirmed' },
        { value: 'in-progress', label: 'In Progress' },
        { value: 'completed', label: 'Completed' },
        { value: 'cancelled', label: 'Cancelled' },
        { value: 'no-show', label: 'No Show' }
    ];

    const getStatusIcon = (status: AppointmentStatus) => {
        switch (status) {
            case 'scheduled': return <Clock className="w-4 h-4" />;
            case 'confirmed': return <CheckCircle className="w-4 h-4" />;
            case 'in-progress': return <PlayCircle className="w-4 h-4" />;
            case 'completed': return <CheckCircle className="w-4 h-4" />;
            case 'cancelled': return <XCircle className="w-4 h-4" />;
            case 'no-show': return <AlertCircle className="w-4 h-4" />;
            default: return <Clock className="w-4 h-4" />;
        }
    };

    const getStatusColor = (status: AppointmentStatus) => {
        switch (status) {
            case 'scheduled': return 'bg-blue-100 text-blue-800';
            case 'confirmed': return 'bg-green-100 text-green-800';
            case 'in-progress': return 'bg-orange-100 text-orange-800';
            case 'completed': return 'bg-emerald-100 text-emerald-800';
            case 'cancelled': return 'bg-red-100 text-red-800';
            case 'no-show': return 'bg-gray-100 text-gray-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const formatTime = (time: string) => {
        const [hours, minutes] = time.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour % 12 || 12;
        return `${displayHour}:${minutes} ${ampm}`;
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    const handleStatusChange = (appointmentId: string, newStatus: AppointmentStatus) => {
        store.updateAppointmentStatus(appointmentId, newStatus);
    };

    return (
        <MyAppointmentsContext.Provider value={store}>
            <main className="max-w-7xl mx-auto p-6 space-y-6">
                {/* Header Section */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-strong">My Appointments</h1>
                        <p className="text-secondary mt-1">Manage your patient appointments</p>
                    </div>
                </div>

                {/* Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-white p-4 rounded-lg border border-secondary">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-secondary">Today's Appointments</p>
                                <p className="text-2xl font-bold text-strong">{store.todayAppointments.length}</p>
                            </div>
                            <Calendar className="w-8 h-8 text-blue-500" />
                        </div>
                    </div>

                    <div className="bg-white p-4 rounded-lg border border-secondary">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-secondary">Upcoming</p>
                                <p className="text-2xl font-bold text-strong">{store.upcomingAppointments.length}</p>
                            </div>
                            <Clock className="w-8 h-8 text-orange-500" />
                        </div>
                    </div>

                    <div className="bg-white p-4 rounded-lg border border-secondary">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-secondary">Completed Today</p>
                                <p className="text-2xl font-bold text-strong">{store.completedToday}</p>
                            </div>
                            <CheckCircle className="w-8 h-8 text-green-500" />
                        </div>
                    </div>

                    <div className="bg-white p-4 rounded-lg border border-secondary">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-secondary">Revenue</p>
                                <p className="text-2xl font-bold text-strong">${store.totalRevenue}</p>
                            </div>
                            <DollarSign className="w-8 h-8 text-emerald-500" />
                        </div>
                    </div>
                </div>

                {/* Filters Section */}
                <div className="bg-white p-4 rounded-lg border border-secondary space-y-4">
                    <div className="flex flex-col lg:flex-row gap-4">
                        {/* Time Filter */}
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-strong mb-2">Time Period</label>
                            <div className="flex flex-wrap gap-2">
                                {timeFilterOptions.map(option => (
                                    <button
                                        key={option.value}
                                        onClick={() => store.setTimeFilter(option.value)}
                                        className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                                            store.selectedTimeFilter === option.value
                                                ? 'bg-primary text-on-primary'
                                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                        }`}
                                    >
                                        {option.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Status Filter */}
                        <div className="flex-1">
                            <label className="block text-sm font-medium text-strong mb-2">Status</label>
                            <select
                                value={store.selectedStatusFilter}
                                onChange={(e) => store.setStatusFilter(e.target.value as AppointmentStatus | 'all')}
                                className="w-full px-3 py-2 border border-secondary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                            >
                                {statusFilterOptions.map(option => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Search Bar */}
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Search by patient name, type, or notes..."
                            value={store.searchQuery}
                            onChange={(e) => store.setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-secondary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                        />
                    </div>
                </div>

                {/* Appointments List */}
                <div className="bg-white rounded-lg border border-secondary overflow-hidden">
                    <div className="px-6 py-4 border-b border-secondary">
                        <h2 className="text-lg font-semibold text-strong">
                            Appointments ({store.filteredAppointments.length})
                        </h2>
                    </div>

                    <div className="divide-y divide-secondary">
                        {store.filteredAppointments.length === 0 ? (
                            <div className="p-12 text-center">
                                <Calendar className="w-12 h-12 text-secondary mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-strong mb-2">No appointments found</h3>
                                <p className="text-secondary">
                                    {store.searchQuery || store.selectedStatusFilter !== 'all' || store.selectedTimeFilter !== 'today'
                                        ? 'Try adjusting your filters'
                                        : 'You have no appointments for the selected time period'
                                    }
                                </p>
                            </div>
                        ) : (
                            store.filteredAppointments.map((appointment) => (
                                <div key={appointment.id} className="p-6 hover:bg-gray-50 transition-colors">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-start gap-4 flex-1">
                                            {/* Patient Avatar and Info */}
                                            <div className="flex items-center gap-3">
                                                <User className="w-10 h-10 text-secondary" />
                                                <div>
                                                    <h3 className="font-semibold text-strong">{appointment.patientName}</h3>
                                                    <p className="text-secondary text-sm">ID: {appointment.patientId}</p>
                                                    {appointment.patientPhone && (
                                                        <div className="flex items-center gap-1 text-secondary text-sm">
                                                            <Phone className="w-3 h-3" />
                                                            {appointment.patientPhone}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Appointment Details */}
                                            <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
                                                <div>
                                                    <div className="flex items-center gap-2 text-sm text-secondary mb-1">
                                                        <Calendar className="w-4 h-4" />
                                                        {formatDate(appointment.date)}
                                                    </div>
                                                    <div className="flex items-center gap-2 text-sm text-secondary">
                                                        <Clock className="w-4 h-4" />
                                                        {formatTime(appointment.time)} ({appointment.duration}min)
                                                    </div>
                                                </div>

                                                <div>
                                                    <p className="text-sm font-medium text-strong mb-1">{appointment.type}</p>
                                                    {appointment.symptoms && (
                                                        <p className="text-sm text-secondary">
                                                            <span className="font-medium">Symptoms:</span> {appointment.symptoms}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(appointment.status)}`}>
                                                        {getStatusIcon(appointment.status)}
                                                        {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex items-center gap-2 ml-4">
                                            <Button variant="outline" size="sm">
                                                <FileText className="w-4 h-4 mr-1" />
                                                Details
                                            </Button>

                                            {appointment.status === 'scheduled' && (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => handleStatusChange(appointment.id, 'in-progress')}
                                                    className="text-orange-600 border-orange-300 hover:bg-orange-50"
                                                >
                                                    <PlayCircle className="w-4 h-4 mr-1" />
                                                    Start
                                                </Button>
                                            )}

                                            {appointment.status === 'in-progress' && (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => handleStatusChange(appointment.id, 'completed')}
                                                    className="text-green-600 border-green-300 hover:bg-green-50"
                                                >
                                                    <CheckCircle className="w-4 h-4 mr-1" />
                                                    Complete
                                                </Button>
                                            )}
                                        </div>
                                    </div>

                                    {/* Additional Details */}
                                    {appointment.notes && (
                                        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                                            <p className="text-sm text-secondary">
                                                <span className="font-medium">Notes:</span> {appointment.notes}
                                            </p>
                                        </div>
                                    )}

                                    {/* Diagnosis and Prescription */}
                                    {(appointment.diagnosis || appointment.prescription) && (
                                        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                                            {appointment.diagnosis && (
                                                <div className="p-3 bg-blue-50 rounded-lg">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <Stethoscope className="w-4 h-4 text-blue-600" />
                                                        <span className="text-sm font-medium text-blue-800">Diagnosis</span>
                                                    </div>
                                                    <p className="text-sm text-blue-700">{appointment.diagnosis}</p>
                                                </div>
                                            )}

                                            {appointment.prescription && (
                                                <div className="p-3 bg-green-50 rounded-lg">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        <FileText className="w-4 h-4 text-green-600" />
                                                        <span className="text-sm font-medium text-green-800">Prescription</span>
                                                    </div>
                                                    <p className="text-sm text-green-700">{appointment.prescription}</p>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* Follow-up */}
                                    {appointment.followUpDate && (
                                        <div className="mt-3 p-3 bg-orange-50 rounded-lg">
                                            <div className="flex items-center gap-2">
                                                <Calendar className="w-4 h-4 text-orange-600" />
                                                <span className="text-sm font-medium text-orange-800">
                                                    Follow-up: {formatDate(appointment.followUpDate)}
                                                </span>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </main>
        </MyAppointmentsContext.Provider>
    );
});

export default MyAppointmentsPage;