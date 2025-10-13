import React from "react";
import { useNavigate } from "react-router-dom";

export default function PatientSelection() {
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const appointmentData = {
      patientName: "John Doe",
      doctorName: "Dr. Sneha Patil",
      date: "2025-10-15",
      time: "10:00 AM",
      paymentStatus: "Paid",
      report: "Blood Test",
      status: "Upcoming",
    };

    // ✅ Navigate to AppointmentsPage with appointment data
    navigate("/appointments", { state: { appointment: appointmentData } });
  };

  return (
    <form onSubmit={handleSubmit} className="p-6 max-w-lg mx-auto space-y-4">
      {/* your real input fields for patient, doctor, date, etc. */}
      <button
        type="submit"
        className="bg-blue-600 text-white px-4 py-2 rounded-md"
      >
        Submit
      </button>
    </form>
  );
}
