import { Observer } from "mobx-react-lite";
import { useAdminNewAppointmentStore } from "../context";
import { DoctorItem } from "./doctor-item";

/**
 * DoctorsList Component
 *
 * Displays a filtered list of doctors based on:
 * - Specialty filter (optional)
 * - Doctor search query (optional)
 *
 * The component observes the store state and updates reactively
 * when filters change. Shows "No doctors found" message when
 * the filter criteria don't match any doctors.
 */
export function DoctorsList() {
    const store = useAdminNewAppointmentStore();

    return (
        <div className="p-6 bg-surface border border-default rounded-lg">
            {/* Header Section */}
            <div className="mb-5">
                <h3 className="text-base font-semibold text-strong">
                    Available Doctors & Time Slots
                </h3>
                <p className="text-sm text-secondary mt-1">
                    Select a time slot to book appointment
                </p>
            </div>

            {/* Doctors List - Reactive Observer */}
            <Observer>
                {() => {
                    const filteredDoctors = store.getFilteredDoctors();

                    if (filteredDoctors.length === 0) {
                        return (
                            <div className="text-center py-12 text-secondary">
                                <p className="text-base mb-1">No doctors found</p>
                                <p className="text-sm">
                                    Try adjusting your search or filter criteria
                                </p>
                            </div>
                        );
                    }

                    return (
                        <div className="space-y-4">
                            {filteredDoctors.map((doctor) => (
                                <DoctorItem key={doctor.id} doctor={doctor} />
                            ))}
                        </div>
                    );
                }}
            </Observer>
        </div>
    );
}
