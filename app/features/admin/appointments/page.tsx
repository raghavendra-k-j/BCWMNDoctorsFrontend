import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { AppointmentsContext } from "./context";
import { AppointmentsStore } from "./store";
import { Button } from "@/ui/components/button";
import { Calendar, Search, Plus, Filter } from "lucide-react";
import { useState } from "react";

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

    
            // ✅ State for search
            const [searchTerm, setSearchTerm] = useState("");

            // ✅ Filtered data logic
            const filteredData = patientData.filter((item) => {
                const term = searchTerm.toLowerCase();
                return (
                item.patient_name.toLowerCase().includes(term) ||
                item.doctor_name.toLowerCase().includes(term) ||
                item.paymentStatus.toLowerCase().includes(term) ||
                item.status?.toLowerCase().includes(term)
                );
            });

    

    const renderListView = () => (
        <>
            {/* ✅ Search Bar */}
            <div className="relative mb-6">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-secondary w-4 h-4" />
                    <input
                        type="text"
                        placeholder="Search appointments..."
                        className="w-full pl-10 pr-4 py-3 border border-secondary rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
            </div>

            {/* Appointment Table */}
                <div className="bg-white rounded-lg shadow overflow-x-auto">
                    <div className="min-w-full">
                        <table className="w-full table-auto border-collapse text-sm text-left">
                        <thead className="bg-gray-100 text-gray-700 uppercase text-xs">
                            <tr>
                            <th className="px-4 py-3">ID</th>
                            <th className="px-4 py-3">Patient Name</th>
                            <th className="px-4 py-3">Doctor</th>
                            <th className="px-4 py-3">Date</th>
                            <th className="px-4 py-3">Time</th>
                            <th className="px-4 py-3">Payment</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredData.length > 0 ? (
                            filteredData.map((item) => (
                                <tr key={item.Appointment_id} className="border-b hover:bg-gray-50 transition">
                                <td className="px-4 py-3 font-medium text-gray-800">{item.Appointment_id}</td>
                                <td className="px-4 py-3">{item.patient_name}</td>
                                <td className="px-4 py-3">{item.doctor_name}</td>
                                <td className="px-4 py-3">{item.date}</td>
                                <td className="px-4 py-3">{item.time}</td>
                                <td className="px-4 py-3">{item.paymentStatus}</td>
                                <td className="px-4 py-3">
                                    <span
                                    className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusStyle(item.status)}`}
                                    >
                                    {item.status}
                                    </span>
                                </td>
                                <td className="px-4 py-3 text-center space-x-2">
                                    <button className="px-3 py-1 bg-blue-500 text-white rounded-md text-xs hover:bg-blue-600">View</button>
                                    <button className="px-3 py-1 bg-yellow-500 text-white rounded-md text-xs hover:bg-yellow-600">Reschedule</button>
                                    <button className="px-3 py-1 bg-red-500 text-white rounded-md text-xs hover:bg-red-600">Cancel</button>
                                </td>
                                </tr>
                            ))
                            ) : (
                            <tr>
                                <td colSpan={8} className="text-center py-6 text-gray-500 text-sm">
                                No records found
                                </td>
                            </tr>
                            )}
                        </tbody>
                        </table>
                    </div>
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
