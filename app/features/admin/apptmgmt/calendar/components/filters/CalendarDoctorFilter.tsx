import React from 'react';
import { Observer } from 'mobx-react-lite';
import { CalendarViewContext } from '../../store';
import { FilterButton } from "@/features/shared/components/button/filter-button";
import { CALENDAR_COLORS } from '../../constants/colors';

export function CalendarDoctorFilter() {
    const store = React.useContext(CalendarViewContext)!;
    const [isOpen, setIsOpen] = React.useState(false);
    const [searchTerm, setSearchTerm] = React.useState("");
    const dropdownRef = React.useRef<HTMLDivElement>(null);

    // Close dropdown when clicking outside
    React.useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
            return () => document.removeEventListener('mousedown', handleClickOutside);
        }
    }, [isOpen]);

    // Reset search when closed
    React.useEffect(() => {
        if (!isOpen) {
            setSearchTerm("");
        }
    }, [isOpen]);

    return (
        <Observer>
            {() => {
                const selectedDoctor = store.doctors.find(d => d.id === store.doctorFilter);
                const displayLabel = selectedDoctor ? selectedDoctor.doctorName : 'All Doctors';

                const filteredDoctors = store.doctors.filter(doc =>
                    doc.doctorName.toLowerCase().includes(searchTerm.toLowerCase())
                );

                return (
                    <div className="relative" ref={dropdownRef}>
                        {/* Trigger Button */}
                        <FilterButton
                            className="max-w-40 w-40"
                            onClick={() => setIsOpen(!isOpen)}
                        >
                            {displayLabel}
                        </FilterButton>

                        {/* Dropdown Menu */}
                        {isOpen && (
                            <div className={`absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-lg border z-50 ${CALENDAR_COLORS.grid.dayBorder}`}>
                                <div className="p-4">
                                    <h3 className={`text-sm font-semibold mb-3 ${CALENDAR_COLORS.controls.sectionTitle}`}>
                                        Filter by Doctor
                                    </h3>

                                    <div className="space-y-2">
                                        {/* Search Input */}
                                        <div className="mb-2 px-1">
                                            <input
                                                type="text"
                                                placeholder="Search doctor..."
                                                value={searchTerm}
                                                className={`w-full px-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${CALENDAR_COLORS.grid.dayBorder}`}
                                                onClick={(e) => e.stopPropagation()}
                                                onChange={(e) => setSearchTerm(e.target.value)}
                                            />
                                        </div>

                                        <div className="max-h-60 overflow-y-auto space-y-1">
                                            {/* All Doctors Option */}
                                            <label className={`flex items-center space-x-3 p-2 rounded cursor-pointer ${CALENDAR_COLORS.grid.dayHover}`}>
                                                <input
                                                    type="radio"
                                                    name="doctor-filter"
                                                    checked={!store.doctorFilter}
                                                    onChange={() => {
                                                        store.changeDoctorFilter(null);
                                                        setIsOpen(false);
                                                    }}
                                                    className={`w-4 h-4 ${CALENDAR_COLORS.form.radio}`}
                                                />
                                                <span className={`text-sm flex-1 ${CALENDAR_COLORS.grid.dayText}`}>All Doctors</span>
                                            </label>

                                            {/* Individual Doctor Options */}
                                            {filteredDoctors.length > 0 ? (
                                                filteredDoctors.map((doctor) => (
                                                    <label
                                                        key={doctor.id}
                                                        className={`flex items-center space-x-3 p-2 rounded cursor-pointer ${CALENDAR_COLORS.grid.dayHover}`}
                                                    >
                                                        <input
                                                            type="radio"
                                                            name="doctor-filter"
                                                            checked={store.doctorFilter === doctor.id}
                                                            onChange={() => {
                                                                store.changeDoctorFilter(doctor.id);
                                                                setIsOpen(false);
                                                            }}
                                                            className={`w-4 h-4 ${CALENDAR_COLORS.form.radio}`}
                                                        />
                                                        <span className={`text-sm flex-1 ${CALENDAR_COLORS.grid.dayText}`}>{doctor.doctorName}</span>
                                                    </label>
                                                ))
                                            ) : (
                                                <div className="p-2 text-sm text-gray-500 text-center">No doctors found</div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Footer with Confirm/Cancel buttons */}
                                    <div className={`flex gap-2 mt-4 pt-3 border-t ${CALENDAR_COLORS.grid.dayBorder}`}>
                                        <button
                                            onClick={() => setIsOpen(false)}
                                            className={`flex-1 px-3 py-2 text-sm font-medium border rounded-lg ${CALENDAR_COLORS.controls.todayButton}`}
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            onClick={() => setIsOpen(false)}
                                            className={`flex-1 px-3 py-2 text-sm font-medium rounded-lg ${CALENDAR_COLORS.primary.action}`}
                                        >
                                            Confirm
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                );
            }}
        </Observer>
    );
}
