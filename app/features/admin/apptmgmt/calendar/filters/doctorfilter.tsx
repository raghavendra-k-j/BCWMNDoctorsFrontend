import React, { useState, useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { CalendarViewContext } from "../store";
import { Checkbox } from "@/ui/components/checkbox";
import { ChevronDown } from "lucide-react";
import { Input } from "@/ui/components/input";
import { FilterCard } from "@/ui/components/filter/card";
import { FilterSection } from "@/features/common/advance-filter/filter-section";


export function CalendarDoctorFilter() {
  const store = React.useContext(CalendarViewContext)!;
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDoctors, setSelectedDoctors] = useState<string[]>([]);

  // Sync state when popover opens
  useEffect(() => {
    if (open) {
      setSelectedDoctors([...store.doctorFilters]);
    }
  }, [open, store.doctorFilters]);

  // Reset search when closed
  useEffect(() => {
    if (!open) {
      setSearchTerm("");
    }
  }, [open]);

  const apply = () => {
    store.changeDoctorFilter(selectedDoctors);
    setOpen(false);
  };

  const clearAll = () => {
    setSelectedDoctors([]);
    store.changeDoctorFilter([]);
    setOpen(false);
  };

  return (
    <Observer>
      {() => {
        const selectedDoctorsList = store.doctors.filter((d) =>
          store.doctorFilters.includes(d.id)
        );

        const filteredDoctors = store.doctors.filter((doc) =>
          doc.doctorName.toLowerCase().includes(searchTerm.toLowerCase())
        );

        let activeFiltersLabel = "Select Doctors";
        if (selectedDoctorsList.length === 1) {
          activeFiltersLabel = ` ${selectedDoctorsList[0].doctorName}`;
        } else if (selectedDoctorsList.length > 1) {
          activeFiltersLabel = `${selectedDoctorsList.length}  Selected`;
        }

        return (
          <FilterCard
            open={open}
            onOpenChange={setOpen}
            activeFiltersCount={selectedDoctorsList.length}
            onApply={apply}
            onClear={clearAll}
            clearLabel="Clear All"
            applyLabel="Apply"
            customTrigger={
              <button className="h-9 px-3 py-1.5 bg-white border border-gray-200 rounded-lg shadow-sm hover:bg-gray-50 transition-colors flex items-center justify-between min-w-[140px] gap-2">
                <span className="text-sm font-medium text-gray-700 truncate">
                  {activeFiltersLabel}
                </span>
                <ChevronDown className="w-4 h-4 text-gray-500" />
              </button>
            }
          >
            {/* Doctor Filter */}
            <FilterSection
              label="Filter by Doctor"
              count={selectedDoctorsList.length}
            >
              {/* Search Input */}
              <div className="mb-1">
                <Input
                  type="text"
                  placeholder="Search doctor..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <div className="space-y-1.5 mt-1">
                {/* Individual Doctor Options */}
                {filteredDoctors.length > 0 ? (
                  filteredDoctors.map((doctor) => (
                    <label
                      key={doctor.id}
                      className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-1 rounded"
                    >
                      <Checkbox
                        checked={selectedDoctors.includes(doctor.id)}
                        onCheckedChange={() =>
                          setSelectedDoctors((prev) =>
                            prev.includes(doctor.id)
                              ? prev.filter((id) => id !== doctor.id)
                              : [...prev, doctor.id]
                          )
                        }
                      />
                      <span className="text-sm">{doctor.doctorName}</span>
                    </label>
                  ))
                ) : (
                  <div className="p-2 text-sm text-gray-500 text-center">
                    No doctors found
                  </div>
                )}
              </div>
            </FilterSection>
          </FilterCard>
        );
      }}
    </Observer>
  );
}