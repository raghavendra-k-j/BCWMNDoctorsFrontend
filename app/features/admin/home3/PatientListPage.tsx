import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import { CalendarDays } from "lucide-react";
import { patientsByDate } from "./mockData";

const PatientListPage = () => {
  const location = useLocation();
  const initialDate = (location.state as { date: string })?.date || new Date().toISOString().split("T")[0];
  const [selectedDate, setSelectedDate] = useState<string>(initialDate);

  const patients = patientsByDate[selectedDate] || [];

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">Patients for {selectedDate}</h2>
        <div className="flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-gray-500" />
          <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="border rounded px-2 py-1" />
        </div>
      </div>

      {patients.length === 0 ? (
        <p>No patients for this date.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {patients.map((p, idx) => (
            <div key={idx} className="p-4 border rounded-xl shadow-sm hover:shadow-md transition-all bg-gray-50">
              <p className="font-medium text-gray-900">{p.name}</p>
              <p className="text-gray-500 text-sm">{p.reason}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PatientListPage;
