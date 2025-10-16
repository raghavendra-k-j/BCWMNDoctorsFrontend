import { LogIn, User } from "lucide-react";
import { Link } from "react-router";
import { patientLoginRoute } from "@/features/shared/routes/patient-auth-routes";

export function PatientLoginBanner() {
    return (
        <section className="w-full bg-gradient-to-r from-blue-50 to-indigo-50 py-4 border-y border-blue-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-center gap-4">
                    <div className="flex items-center gap-2 text-slate-700">
                        <User size={16} className="text-blue-600" />
                        <span className="text-sm font-medium">Already booked a consultation?</span>
                    </div>

                    <Link
                        to={patientLoginRoute}
                        className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold text-sm shadow-md hover:shadow-lg transition-all duration-200"
                    >
                        <LogIn size={16} />
                        Patient Login
                    </Link>
                </div>
            </div>
        </section>
    );
}