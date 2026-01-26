import React, { useState, useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { CalendarViewContext } from "../store";
import { Popover, PopoverTrigger, PopoverContent } from "@/ui/components/popover";
import { Checkbox } from "@/ui/components/checkbox";
import { Button } from "@/ui/components/button";
import { ChevronDown } from "lucide-react";
import { Input } from "@/ui/components/input";

export function CalendarDoctorFilter() {
  const store = React.useContext(CalendarViewContext)!;
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDoctors, setSelectedDoctors] = useState<string[]>([]);

  // Sync state when popover opens
  useEffect(() => {
    if (open) {
      // If no filter is set, consider all doctors selected
      if (!store.doctorFilter) {
        setSelectedDoctors([]);
      } else {
        setSelectedDoctors([store.doctorFilter]);
      }
    }
  }, [open, store.doctorFilter]);

  // Reset search when closed
  useEffect(() => {
    if (!open) {
      setSearchTerm("");
    }
  }, [open]);

  const apply = () => {
    // If no doctors selected or multiple selected, show all
    if (selectedDoctors.length === 0 || selectedDoctors.length > 1) {
      store.changeDoctorFilter(null);
    } else {
      store.changeDoctorFilter(selectedDoctors[0]);
    }
    setOpen(false);
  };

  const clearAll = () => {
    setSelectedDoctors([]);
    store.changeDoctorFilter(null);
    setOpen(false);
  };

  return (
    <Observer>
      {() => {
        const selectedDoctor = store.doctors.find(
          (d) => d.id === store.doctorFilter
        );

        const filteredDoctors = store.doctors.filter((doc) =>
          doc.doctorName.toLowerCase().includes(searchTerm.toLowerCase())
        );

        return (
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <button className="h-9 px-3 py-1.5 bg-white border border-gray-200 rounded-lg shadow-sm hover:bg-gray-50 transition-colors flex items-center justify-between min-w-[140px] gap-2">
                <span className="text-sm font-medium text-gray-700 truncate">
                  {selectedDoctor ? selectedDoctor.doctorName : "All Doctors"}
                </span>
                <ChevronDown className="w-4 h-4 text-gray-500" />
              </button>
            </PopoverTrigger>

            <PopoverContent className="w-80 p-0 overflow-hidden">
              {/* Scrollable Body */}
              <div className="max-h-[350px] overflow-y-auto p-4 space-y-6">
                {/* Doctor Filter */}
                <div>
                  <h4 className="font-medium text-sm mb-1">Filter by Doctor</h4>

                  {/* Search Input */}
                  <div className="mb-3">
                    <Input
                      type="text"
                      placeholder="Search doctor..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    {/* All Doctors Option */}
                    <label className="flex items-center gap-2">
                      <Checkbox
                        checked={selectedDoctors.length === 0}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedDoctors([]);
                          }
                        }}
                      />
                      <span className="text-sm font-medium">All Doctors</span>
                    </label>

                    {/* Individual Doctor Options */}
                    {filteredDoctors.length > 0 ? (
                      filteredDoctors.map((doctor) => (
                        <label
                          key={doctor.id}
                          className="flex items-center gap-2"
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
                </div>
              </div>

              {/* FIXED FOOTER */}
              <div className="flex justify-between border-t p-3 bg-white sticky bottom-0">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearAll}
                >
                  Clear All
                </Button>
                <Button size="sm" onClick={apply}>
                  Apply
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        );
      }}
    </Observer>
  );
}
