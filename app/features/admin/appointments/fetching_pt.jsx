import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { AppointmentsContext } from "./context";
import { AppointmentsStore } from "./store";
import { Button } from "@/ui/components/button";
import { Calendar, Search, Plus, Filter } from "lucide-react";

type ViewType = 'list' | 'slots';

export default function AppointmentsPage() {
    const navigate = useNavigate();
    const location = useLocation(); // ✅ Correct location usage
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

    const handleView = (appointment: any) => {
        navigate('/admin/view-appointment', { state: { appointment } });
    };

    const handleReschedule = (appointment: any) => {
        navigate('/admin/reschedule-appointment', { state: { appointment } });
    };

    const handleCancel = (appointment: any) => {
        alert(`Cancel appointment for ${appointment.fullName}?`);
        // Add your cancel logic here
    };


     // ✅ Define TypeScript interface
        interface PatientInformation {
        Appointment_id: number;
        patient_name: string;
        doctor_name: string;
        date?: string;
        time?: string;
        paymentStatus: string;
        report?: string;
        status?: "Completed" | "Upcoming" | "Rescheduled" | "Cancelled";
        }

    // ✅ Mock Data
        const patientData: PatientInformation[] = [
        {
            Appointment_id: 1,
            patient_name: "John Doe",
            doctor_name: "Dr. Richard James",
            date: "2025-10-14",
            time: "10:00 AM",
            paymentStatus: "Paid",
            report: "https://example.com/report1.pdf",
            status: "Completed",
        },
        {
            Appointment_id: 2,
            patient_name: "Alice Smith",
            doctor_name: "Dr. Mary Joseph",
            date: "2025-10-18",
            time: "11:30 AM",
            paymentStatus: "Pending",
            report: "https://example.com/report2.pdf",
            status: "Upcoming",
        },
        {
            Appointment_id: 3,
            patient_name: "Robert Taylor",
            doctor_name: "Dr. John Carter",
            date: "2025-10-10",
            time: "09:15 AM",
            paymentStatus: "Paid",
            report: "https://example.com/report3.pdf",
            status: "Cancelled",
        },
        {
            Appointment_id: 4,
            patient_name: "Emma Wilson",
            doctor_name: "Dr. Lisa Adams",
            date: "2025-10-20",
            time: "02:00 PM",
            paymentStatus: "Paid",
            report: "https://example.com/report4.pdf",
            status: "Rescheduled",
        },
        ];

    // ✅ Helper to get color styles based on status
        const getStatusStyle = (status?: string) => {
        switch (status) {
            case "Completed":
            return "bg-green-100 text-green-700";
            case "Upcoming":
            return "bg-blue-100 text-blue-700";
            case "Rescheduled":
            return "bg-yellow-100 text-yellow-700";
            case "Cancelled":
            return "bg-red-100 text-red-700";
            default:
            return "bg-gray-100 text-gray-700";
        }
    };

    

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

            {/* Appointment Table */}
            <div className="bg-white rounded-lg shadow overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doctor Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Report</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {appointment ? (
                            <tr className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{appointment.fullName}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{appointment.selectedDoctor}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{appointment.appointmentDate}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{appointment.selectedSlot}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{appointment.paymentStatus || "Pending"}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                    {appointment.report ? (
                                        <a href={appointment.report} target="_blank" className="text-blue-600 hover:underline">View</a>
                                    ) : "N/A"}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span
                                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                            appointment.status === "Completed"
                                                ? "bg-green-100 text-green-800"
                                                : appointment.status === "Upcoming"
                                                ? "bg-blue-100 text-blue-800"
                                                : appointment.status === "Reschedule"
                                                ? "bg-yellow-100 text-yellow-800"
                                                : appointment.status === "Cancelled"
                                                ? "bg-red-100 text-red-800"
                                                : "bg-gray-100 text-gray-800"
                                        }`}
                                    >
                                        {appointment.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium flex gap-2">
                                    <button
                                        className="text-blue-600 hover:text-blue-900"
                                        onClick={() => handleView(appointment)}
                                    >
                                        View
                                    </button>
                                    <button
                                        className="text-yellow-600 hover:text-yellow-900"
                                        onClick={() => handleReschedule(appointment)}
                                    >
                                        Reschedule
                                    </button>
                                    <button
                                        className="text-red-600 hover:text-red-900"
                                        onClick={() => handleCancel(appointment)}
                                    >
                                        Cancel
                                    </button>
                                </td>
                            </tr>
                        ) : (
                            <tr>
                                <td colSpan={8} className="px-6 py-4 text-center text-gray-500">
                                    No appointments found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </>
    );

    const renderSlotsView = () => (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 px-3 py-2 border border-secondary rounded-lg">
                        <Calendar className="w-4 h-4 text-secondary" />
                        <span className="text-sm font-medium text-strong">
                            {selectedDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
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

                {activeView === 'list' ? renderListView() : renderSlotsView()}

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
