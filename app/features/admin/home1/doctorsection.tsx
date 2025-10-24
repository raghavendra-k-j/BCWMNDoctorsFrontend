import React, { useState } from "react";
import {
  CalendarDays,
  ClipboardList,
  IndianRupee,
  Users,
  Info,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { useNavigate } from "react-router-dom";

// ------------------ Dashboard Top Stats ------------------
const stats = [
  {
    title: "Today's Online Appointments",
    value: 12,
    icon: <CalendarDays className="h-6 w-6 text-blue-500" />,
    bg: "bg-blue-50",
  },
  {
    title: "Today's Revenue",
    value: "₹1,25,000",
    icon: <IndianRupee className="h-6 w-6 text-yellow-500" />,
    bg: "bg-yellow-50",
  },
  {
    title: "Total Appointments Completed",
    value: 356,
    icon: <ClipboardList className="h-6 w-6 text-green-500" />,
    bg: "bg-green-50",
  },
  {
    title: "Total Patients",
    value: 48,
    icon: <Users className="h-6 w-6 text-purple-500" />,
    bg: "bg-purple-50",
  },
];

// ------------------ Appointment Data ------------------
const todayAppointments = [
  { name: "Anita Sharma", reason: "Consultation", time: "09:30 AM", status: "Ongoing" },
  { name: "Ravi Mehta", reason: "Follow-up", time: "10:15 AM", status: "Scheduled" },
  { name: "Pooja Patel", reason: "Check-up", time: "11:00 AM", status: "Scheduled" },
  { name: "Drashti Joshi", reason: "Fever", time: "11:45 AM", status: "Ongoing" },
  { name: "Rohit Jain", reason: "General", time: "12:00 PM", status: "Completed" },
];

const nextPatients = [
  { patient_name: "Anita Sharma", reason: "Consultation", join_call: "09:30 AM", reports: "Ongoing" },
  { patient_name: "Ravi Mehta", reason: "Follow-up", join_call: "10:15 AM", reports: "Pending" },
  { patient_name: "Pooja Patel", reason: "Check-up", join_call: "11:00 AM", reports: "Completed" },
  { patient_name: "Drashti Joshi", reason: "Fever", join_call: "11:45 AM", reports: "Ongoing" },
  { patient_name: "Rohit Jain", reason: "General", join_call: "12:00 PM", reports: "Ongoing" },
];

// ------------------ Chart Data ------------------
const chartData = [
  { name: "Scheduled", value: 10 },
  { name: "Completed", value: 5 },
  { name: "Cancelled", value: 2 },
  { name: "Rescheduled", value: 3 },
];

const COLORS = ["#3b82f6", "#22c55e", "#f97316", "#14b8a6"];

// ------------------ Upcoming Appointment Table ------------------
type AppointmentSummary = {
  date: string;
  patients: number;
};

const appointmentData: AppointmentSummary[] = [
  { date: "2025-10-24", patients: 5 },
  { date: "2025-10-25", patients: 2 },
  { date: "2025-10-26", patients: 3 },
];

// ------------------ Main Component ------------------
const DoctorDashboard: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [filteredData, setFilteredData] = useState<AppointmentSummary[]>(appointmentData);
  const navigate = useNavigate();

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSelectedDate(value);

    if (value) {
      const filtered = appointmentData.filter((item) => item.date === value);
      setFilteredData(filtered.length ? filtered : []);
    } else {
      setFilteredData(appointmentData);
    }
  };

  const handleSeeList = (date: string) => {
    navigate(`/appointments/${date}`);
  };

  return (
    <div className="space-y-6 bg-gray-50 min-h-screen mb-10">
      {/* === Top Stats === */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((item, index) => (
          <div
            key={index}
            className={`flex items-center justify-between p-5 rounded-2xl shadow-sm ${item.bg}`}
          >
            <div>
              <p className="text-sm font-medium text-gray-600">{item.title}</p>
              <h2 className="text-2xl font-bold text-gray-900">{item.value}</h2>
            </div>
            <div className="p-3 bg-white rounded-xl shadow-sm">{item.icon}</div>
          </div>
        ))}
      </div>

      {/* === Appointment Overview Section === */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ---- Today's Online Appointments ---- */}
        <div className="bg-white border rounded-xl shadow p-4">
          <div className="flex justify-between items-center mb-3">
            <h2 className="font-semibold text-gray-800">
              Today's Online Appointments
            </h2>
            <button className="text-sm text-blue-600 font-medium hover:underline">
              See All
            </button>
          </div>

          <div className="divide-y">
            {todayAppointments.map((apt, idx) => (
              <div key={idx} className="py-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-gray-900">{apt.name}</p>
                    <Info className="w-4 h-4 text-blue-500 cursor-pointer" />
                  </div>
                  <span className="text-xs text-gray-600">{apt.time}</span>
                </div>
                <p className="text-sm text-gray-600">{apt.reason}</p>
                <span
                  className={`inline-block mt-1 text-xs font-medium px-2 py-0.5 rounded-full ${
                    apt.status === "Ongoing"
                      ? "bg-green-100 text-green-700"
                      : apt.status === "Completed"
                      ? "bg-blue-100 text-blue-700"
                      : "bg-gray-100 text-gray-700"
                  }`}
                >
                  {apt.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* ---- Next Patient Details ---- */}
        <div className="bg-white border rounded-xl shadow p-4">
          <h2 className="font-semibold text-gray-800 mb-2">Next Patient Details</h2>
          <div className="divide-y">
            {nextPatients.map((apt, idx) => (
              <div key={idx} className="py-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-gray-900">{apt.patient_name}</p>
                    <Info className="w-4 h-4 text-blue-500 cursor-pointer" />
                  </div>
                  <span className="text-xs text-gray-600">{apt.reason}</span>
                </div>
                <p>
                  <span className="font-medium">Join Meeting:</span>{" "}
                  <button className="text-blue-600 hover:underline">Click to Join</button>
                </p>
                <p>
                  <span className="font-medium">Reports:</span>{" "}
                  <a href="#" className="text-blue-600 hover:underline">
                    {apt.reports}
                  </a>
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ---- Today's Appointment Summary ---- */}
        <div className="bg-white border rounded-xl shadow p-4">
          <h2 className="font-semibold text-gray-800 mb-3">Today's Appointment Summary</h2>

          {/* --- Appointment Summary Pie Chart --- */}
          <div className="w-full h-56">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* --- Revenue Chart Section --- */}
          <h2 className="font-semibold text-gray-800 mt-6 mb-3">Revenue Overview</h2>
          <div className="w-full h-56">
            <ResponsiveContainer>
              <LineChart
                data={[
                  { name: "Mon", revenue: 20000 },
                  { name: "Tue", revenue: 32000 },
                  { name: "Wed", revenue: 28000 },
                  { name: "Thu", revenue: 35000 },
                  { name: "Fri", revenue: 40000 },
                  { name: "Sat", revenue: 30000 },
                  { name: "Sun", revenue: 37000 },
                ]}
                margin={{ top: 10, right: 20, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#3b82f6"
                  strokeWidth={2}
                  dot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ---- Upcoming Online Appointments ---- */}
      <div className="bg-white border rounded-xl shadow p-5">
        <h2 className="font-semibold text-gray-800 mb-4">
          Upcoming Online Appointments (This week / Month / Date Range)
        </h2>

        {/* --- Date Filter --- */}
        <div className="flex items-center gap-3 mb-4">
          <label className="text-gray-700 font-medium text-sm">Select Date:</label>
          <input
            type="date"
            value={selectedDate}
            onChange={handleDateChange}
            className="border rounded-lg px-3 py-1.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>

        {/* --- Table --- */}
        <div className="overflow-x-auto">
          <table className="min-w-full border border-gray-300 rounded-lg text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="border px-4 py-2 text-left">Date</th>
                <th className="border px-4 py-2 text-center"># of Patients</th>
                <th className="border px-4 py-2 text-center">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.length > 0 ? (
                filteredData.map((item, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="border px-4 py-2">{item.date}</td>
                    <td className="border px-4 py-2 text-center">{item.patients}</td>
                    <td className="border px-4 py-2 text-center">
                      <button
                        onClick={() => handleSeeList(item.date)}
                        className="text-blue-600 hover:underline font-medium"
                      >
                        See list
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="border px-4 py-4 text-center text-gray-500">
                    No appointments for selected date
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
