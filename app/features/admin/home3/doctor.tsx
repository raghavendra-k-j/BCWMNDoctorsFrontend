import React from "react";
import { CalendarDays, IndianRupee, Users, ClipboardList, Clock } from "lucide-react";

const Doctor: React.FC = () => {
  // Dummy doctor data
  const doctorInfo = {
    name: "Dr. Priya Sharma",
    specialization: "Gynecologist",
    experience: "12 Years",
    patientsToday: 8,
    revenueToday: 12500,
    totalRevenue: 325000,
    upcomingAppointments: [
      { name: "Ravi Kumar", time: "09:00 AM", status: "Checked In" },
      { name: "Anita Gupta", time: "10:30 AM", status: "Pending" },
      { name: "Suresh Mehta", time: "11:15 AM", status: "Pending" },
    ],
  };

  // This week’s days (Mon–Sun)
  const weekDays = [
    { day: "Mon", count: 3 },
    { day: "Tue", count: 5 },
    { day: "Wed", count: 4 },
    { day: "Thu", count: 6 },
    { day: "Fri", count: 2 },
    { day: "Sat", count: 1 },
    { day: "Sun", count: 0 },
  ];

  return (
    <div className="p-6 bg-gray-50">


      {/* Doctor Info */}
      <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 mb-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
          <div>
            <h2 className="text-xl font-semibold text-gray-800">
              {doctorInfo.name}
            </h2>
            <p className="text-gray-600">{doctorInfo.specialization}</p>
            <p className="text-sm text-gray-500 mt-1">
              Experience: {doctorInfo.experience}
            </p>
          </div>
          <div className="mt-4 md:mt-0">
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700">
              View Profile
            </button>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl p-5 shadow border border-gray-100 flex items-center gap-4">
          <Users className="w-10 h-10 text-blue-500" />
          <div>
            <p className="text-gray-500 text-sm">Patients Today</p>
            <h3 className="text-xl font-semibold text-gray-800">
              {doctorInfo.patientsToday}
            </h3>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 shadow border border-gray-100 flex items-center gap-4">
          <IndianRupee className="w-10 h-10 text-green-500" />
          <div>
            <p className="text-gray-500 text-sm">Revenue Today</p>
            <h3 className="text-xl font-semibold text-gray-800">
              ₹{doctorInfo.revenueToday.toLocaleString()}
            </h3>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 shadow border border-gray-100 flex items-center gap-4">
          <ClipboardList className="w-10 h-10 text-yellow-500" />
          <div>
            <p className="text-gray-500 text-sm">Total Revenue</p>
            <h3 className="text-xl font-semibold text-gray-800">
              ₹{doctorInfo.totalRevenue.toLocaleString()}
            </h3>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 shadow border border-gray-100 flex items-center gap-4">
          <Clock className="w-10 h-10 text-purple-500" />
          <div>
            <p className="text-gray-500 text-sm">Next Appointment</p>
            <h3 className="text-xl font-semibold text-gray-800">
              {doctorInfo.upcomingAppointments[0].time}
            </h3>
          </div>
        </div>
      </div>

      {/* Upcoming Appointments Table */}
      <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 mb-8">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          Today's Appointments
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-gray-600">
            <thead className="bg-gray-100 text-gray-700">
              <tr>
                <th className="px-4 py-2 text-left">Patient Name</th>
                <th className="px-4 py-2 text-left">Time</th>
                <th className="px-4 py-2 text-left">Status</th>
              </tr>
            </thead>
            <tbody>
              {doctorInfo.upcomingAppointments.map((apt, idx) => (
                <tr
                  key={idx}
                  className="border-b hover:bg-gray-50 transition"
                >
                  <td className="px-4 py-2">{apt.name}</td>
                  <td className="px-4 py-2">{apt.time}</td>
                  <td
                    className={`px-4 py-2 font-medium ${
                      apt.status === "Checked In"
                        ? "text-green-600"
                        : "text-yellow-600"
                    }`}
                  >
                    {apt.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Doctor Schedule (This Week) */}
      <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 mb-8">
        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-blue-500" />
          This Week’s Schedule
        </h2>
        <div className="flex justify-between gap-2">
          {weekDays.map((day, i) => (
            <div
              key={i}
              className={`flex-1 p-4 text-center rounded-lg border ${
                day.count > 0
                  ? "bg-blue-50 border-blue-200"
                  : "bg-gray-50 border-gray-100"
              }`}
            >
              <p className="font-medium text-gray-800">{day.day}</p>
              <p className="text-sm text-gray-500">{day.count} Appts</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};

export default Doctor;
