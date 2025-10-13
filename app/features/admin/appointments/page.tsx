import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { AppointmentsContext } from "./context";
import { AppointmentsStore } from "./store";
import { Button } from "@/ui/components/button";
import { Calendar, Search, Plus, Filter } from "lucide-react";

type ViewType = 'list' | 'slots';

export default function AppointmentsPage() {
    const navigate = useNavigate();
    const location = useLocation(); // ✅ Move inside component
    const appointment = location.state?.appointment;

    const storeRef = React.useRef<AppointmentsStore | null>(null);
    const [activeView, setActiveView] = React.useState<ViewType>('list');
    const [selectedDate, setSelectedDate] = React.useState(new Date());
    const [currentPage, setCurrentPage] = React.useState(1);
    const [searchQuery, setSearchQuery] = React.useState("");

    if (!storeRef.current) {
        storeRef.current = new AppointmentsStore();
    }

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
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            {/* Appointment List */}
            <div className="bg-surface rounded-lg border border-secondary overflow-hidden">
                <div className="px-6 py-4 border-b border-secondary">
                    <h2 className="text-lg font-semibold text-strong">Appointments</h2>
                </div>

                <div className="divide-y divide-secondary">
                    {appointment ? (
                        <div className="px-6 py-4 flex justify-between items-center">
                            <div>
                                <h3 className="font-semibold text-strong">{appointment.fullName}</h3>
                                <p className="text-sm text-secondary">
                                    {appointment.selectedDoctor} — {appointment.consultationType}
                                </p>
                                <p className="text-sm text-secondary">
                                    {appointment.appointmentDate} at {appointment.selectedSlot}
                                </p>
                                <p className="text-sm text-secondary">Reason: {appointment.reason}</p>
                            </div>

                            <div className="text-right">
                                <span className="inline-block bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs">
                                    Confirmed
                                </span>
                            </div>
                        </div>
                    ) : (
                        <div className="p-6 text-secondary text-center">
                            No appointments yet. Add a new one.
                        </div>
                    )}
                </div>
            </div>
        </>
    );

    const renderSlotsView = () => (
        <div className="space-y-6">
            {/* Date Selector */}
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
                        onClick={() => setSelectedDate(new Date(selectedDate.setDate(selectedDate.getDate() - 1)))}
                    >
                        ← Previous
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedDate(new Date(selectedDate.setDate(selectedDate.getDate() + 1)))}
                    >
                        Next →
                    </Button>
                </div>
            </div>

            {/* Search */}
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
        </div>
    );

    return (
        <AppointmentsContext.Provider value={storeRef.current}>
            <main className="max-w-7xl mx-auto p-6 space-y-6">
                {/* Header */}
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

                {/* Content */}
                {activeView === 'list' ? renderListView() : renderSlotsView()}

                {/* Pagination */}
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
