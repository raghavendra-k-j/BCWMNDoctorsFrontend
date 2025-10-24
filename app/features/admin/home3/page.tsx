import React, { useState } from "react";
import { CalendarDays, ClipboardList, IndianRupee, Users, Info, Video, FileText } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid } from "recharts";
import { useNavigate } from "react-router-dom";
import { patientsByDate } from "./mockData";

// --- Top Stats ---
const stats = [
  { title: "Today's Online Appointments", value: 12, icon: <CalendarDays className="h-6 w-6 text-blue-500" />, bg: "bg-blue-50" },
  { title: "Today's Revenue", value: "₹1,25,000", icon: <IndianRupee className="h-6 w-6 text-yellow-500" />, bg: "bg-yellow-50" },
  { title: "Total Appointments Completed", value: 356, icon: <ClipboardList className="h-6 w-6 text-green-500" />, bg: "bg-green-50" },
  { title: "Total Patients", value: 48, icon: <Users className="h-6 w-6 text-purple-500" />, bg: "bg-purple-50" },
];

// --- Today's Appointments ---
const todayAppointments = [
  { name: "Anita Sharma", reason: "Consultation", time: "09:30 AM", status: "Ongoing" },
  { name: "Ravi Mehta", reason: "Follow-up", time: "10:15 AM", status: "Scheduled" },
  { name: "Pooja Patel", reason: "Check-up", time: "11:00 AM", status: "Scheduled" },
  { name: "Drashti Joshi", reason: "Fever", time: "11:45 AM", status: "Ongoing" },
  { name: "Rohit Jain", reason: "General", time: "12:00 PM", status: "Completed" },
];

// --- Next Patient Details ---
const nextPatients = [
  { patient_name: "Anita Sharma", reason: "Consultation", join_call: "09:30 AM", reports: "Uploaded" },
  { patient_name: "Ravi Mehta", reason: "Follow-up", join_call: "10:15 AM", reports: "Pending" },
  { patient_name: "Pooja Patel", reason: "Check-up", join_call: "11:00 AM", reports: "Uploaded" },
  { patient_name: "Drashti Joshi", reason: "Fever", join_call: "11:45 AM", reports: "Uploaded" },
  { patient_name: "Rohit Jain", reason: "General", join_call: "12:00 PM", reports: "Pending" },
];

// --- Chart Data ---
const chartData = [
  { name: "Scheduled", value: 10 },
  { name: "Completed", value: 5 },
  { name: "Cancelled", value: 2 },
  { name: "Rescheduled", value: 3 },
];
const COLORS = ["#3b82f6", "#22c55e", "#f97316", "#14b8a6"];
const revenueData = [
  { name: "Mon", revenue: 20000 },
  { name: "Tue", revenue: 32000 },
  { name: "Wed", revenue: 28000 },
  { name: "Thu", revenue: 35000 },
  { name: "Fri", revenue: 40000 },
  { name: "Sat", revenue: 30000 },
  { name: "Sun", revenue: 37000 },
];

const DoctorDashboard = () => {
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const navigate = useNavigate();

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedDate(e.target.value);
  };

  const handleSeeList = () => {
    navigate("/admin/patient-list", { state: { date: selectedDate } });
  };

  const patients = patientsByDate[selectedDate] || [];

  return (
    <div className="p-6 bg-gray-50 h-screen overflow-y-scroll space-y-6">
      {/* === Top Stats === */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((item, index) => (
          <div key={index} className={`flex items-center justify-between p-5 rounded-2xl shadow-sm ${item.bg}`}>
            <div>
              <p className="text-sm font-medium text-gray-600">{item.title}</p>
              <h2 className="text-2xl font-bold text-gray-900">{item.value}</h2>
            </div>
            <div className="p-3 bg-white rounded-xl shadow-sm">{item.icon}</div>
          </div>
        ))}
      </div>

      {/* === Appointments + Next Patients === */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Online Appointments */}
        <div className="bg-white border rounded-xl shadow p-5">
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold text-gray-800 text-lg">Today's Online Appointments</h2>
            <button className="text-sm text-blue-600 font-medium hover:underline">See All</button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {todayAppointments.map((apt, idx) => (
              <div key={idx} className="p-4 border rounded-xl shadow-sm hover:shadow-md transition-all bg-gray-50">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="font-semibold text-gray-900">{apt.name}</h3>
                  <span className="text-xs text-gray-500">{apt.time}</span>
                </div>
                <p className="text-sm text-gray-600 mb-2">{apt.reason}</p>
                <span
                  className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full ${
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

        {/* Next Patient Details */}
        <div className="bg-white border rounded-xl shadow p-5">
          <h2 className="font-semibold text-gray-800 text-lg mb-4">Next Patient Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {nextPatients.map((apt, idx) => (
              <div key={idx} className="p-4 border rounded-xl shadow-sm hover:shadow-md transition-all bg-gray-50">
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-900">{apt.patient_name}</h3>
                    <Info className="w-4 h-4 text-blue-500 cursor-pointer" />
                  </div>
                  <span className="text-xs text-gray-500">{apt.reason}</span>
                </div>

                <div className="flex items-center gap-2 mt-1">
                  <Video className="w-4 h-4 text-blue-600" />
                  <button className="text-sm text-blue-600 hover:underline">Join at {apt.join_call}</button>
                </div>

                <div className="flex items-center gap-2 mt-1">
                  <FileText className="w-4 h-4 text-gray-600" />
                  <span className={`text-sm ${apt.reports === "Uploaded" ? "text-green-600" : "text-gray-500"}`}>
                    {apt.reports}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* === Charts Section === */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Appointment Summary */}
        <div className="bg-white border rounded-xl shadow p-5">
          <h2 className="font-semibold text-gray-800 mb-4">Appointment Summary</h2>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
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
        </div>

        {/* Revenue Overview */}
        <div className="bg-white border rounded-xl shadow p-5">
          <h2 className="font-semibold text-gray-800 mb-4">Revenue Overview</h2>
          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* === Patient List by Selected Date === */}
      <div className="bg-white border rounded-xl shadow p-5 mt-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Patient List</h2>
          <div className="flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-gray-500" />
            <input type="date" value={selectedDate} onChange={handleDateChange} className="border rounded px-2 py-1" />
            <button onClick={handleSeeList} className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600">
              See List
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {patients.map((p, idx) => (
            <div key={idx} className="p-4 border rounded-xl shadow-sm hover:shadow-md transition-all bg-gray-50">
              <p className="font-medium text-gray-900">{p.name}</p>
              <p className="text-gray-500 text-sm">{p.reason}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
