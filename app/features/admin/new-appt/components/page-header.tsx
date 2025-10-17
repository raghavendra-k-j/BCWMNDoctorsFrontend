import { CalendarPlus, ChevronRight } from "lucide-react";
import { Link } from "react-router";
import { adminAppointmentsListRoute } from "@/features/shared/routes/admin-routes";

export function PageHeader() {
    return (
        <div className="bg-surface border-b border-default">
            <div className="max-w-7xl mx-auto px-4 py-3">
                {/* Breadcrumbs */}
                <div className="flex items-center text-[13px] text-secondary mb-2">
                    <Link 
                        to={adminAppointmentsListRoute} 
                        className="hover:text-default transition-colors"
                    >
                        Appointments
                    </Link>
                    <ChevronRight className="w-3.5 h-3.5 mx-1.5" />
                    <span className="text-strong font-medium">New Appointment</span>
                </div>

                {/* Page Title */}
                <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-primary-100 flex items-center justify-center">
                        <CalendarPlus className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                        <h1 className="text-lg font-semibold text-strong">Create New Appointment</h1>
                        <p className="text-[13px] text-secondary">Schedule a new appointment for a patient</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
