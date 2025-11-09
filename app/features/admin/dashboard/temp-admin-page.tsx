import { CalendarDays, IndianRupee, LineChart, Mail, MapPin, Phone, Stethoscope, UserPlus, Users } from "lucide-react";
import React from "react";
import {
  PieChart,
  Pie,
  Cell,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Line,
} from "recharts";

import {
  LineChart as ReLineChart,
  Line as ReLine,
  ResponsiveContainer,
  Tooltip,
  CartesianGrid,
} from "recharts";

function TempAdminDashboard() {
  // === Top Statistic Cards ===
   const stats = [
    {
      title: "Today's Appointments",
      value: 24,
      icon: <CalendarDays className="w-8 h-8 text-blue-500" />,
      color: "#3b82f6",
      subtitle: "Appointments scheduled today",
      data: [
        { day: "Mon", value: 10 },
        { day: "Tue", value: 15 },
        { day: "Wed", value: 12 },
        { day: "Thu", value: 20 },
        { day: "Fri", value: 18 },
      ],
    },
    {
      title: "Total Patients Treated",
      value: 1240,
      icon: <Stethoscope className="w-8 h-8 text-green-500" />,
      color: "#22c55e",
      subtitle: "Overall treated this year",
      data: [
        { day: "Mon", value: 30 },
        { day: "Tue", value: 40 },
        { day: "Wed", value: 35 },
        { day: "Thu", value: 50 },
        { day: "Fri", value: 45 },
      ],
    },
    {
      title: "Total Doctors",
      value: 58,
      icon: <Users className="w-8 h-8 text-yellow-500" />,
      color: "#eab308",
      subtitle: "Active doctors in hospital",
      data: [
        { day: "Mon", value: 5 },
        { day: "Tue", value: 6 },
        { day: "Wed", value: 7 },
        { day: "Thu", value: 6 },
        { day: "Fri", value: 8 },
      ],
    },
    {
      title: "Revenue",
      value: "₹8,25,000",
      icon: <IndianRupee className="w-8 h-8 text-purple-500" />,
      color: "#8b5cf6",
      subtitle: "Monthly revenue",
      data: [
        { day: "Mon", value: 100 },
        { day: "Tue", value: 120 },
        { day: "Wed", value: 90 },
        { day: "Thu", value: 130 },
        { day: "Fri", value: 150 },
      ],
    },
    {
      title: "New Patients",
      value: 10,
      icon: <UserPlus className="w-8 h-8 text-pink-500" />,
      color: "#ec4899",
      subtitle: "Joined this month",
      data: [
        { day: "Mon", value: 2 },
        { day: "Tue", value: 3 },
        { day: "Wed", value: 4 },
        { day: "Thu", value: 3 },
        { day: "Fri", value: 5 },
      ],
    },
  ];

  // === Pie Chart Data ===
  const appointmentData = [
    { name: "Completed", value: 50 },
    { name: "Pending", value: 30 },
    { name: "Cancelled", value: 20 },
  ];

  const COLORS = ["#4ade80", "#60a5fa", "#f87171"];

  // === Doctors Table ===
  const doctors = [
    { name: "Dr. Ramesh Mehta", specialty: "Cardiology", availability: "Available" },
    { name: "Dr. Anita Rao", specialty: "Neurology", availability: "Not Available" },
    { name: "Dr. Vikram Patel", specialty: "Orthopedics", availability: "Available" },
    { name: "Dr. Saira Khan", specialty: "Gynecology", availability: "Available" },
    { name: "Dr. John Dsouza", specialty: "Dermatology", availability: "Not Available" },
  ];

  // === Recent Appointments ===
  const pateintStats = [
    { name: "Ravi Kumar", doctor: "Dr. Mehta", availability: "Completed" },
    { name: "Neha Sharma", doctor: "Dr. Rao", availability: "Progressing" },
    { name: "Amit Patel", doctor: "Dr. Patel", availability: "In a queue" },
    { name: "Priya Verma", doctor: "Dr. Khan", availability: "Cancelled" },
    { name: "Vikram Singh", doctor: "Dr. Dsouza", availability: "Upcoming" },
    { name: "Kavita Joshi", doctor: "Dr. Rao", availability: "Available" },
  ];

  // === Yearly Patients Bar Chart ===
  const patientsYearData = [
    { month: "Jan", patients: 220 },
    { month: "Feb", patients: 280 },
    { month: "Mar", patients: 250 },
    { month: "Apr", patients: 300 },
    { month: "May", patients: 270 },
    { month: "Jun", patients: 310 },
    { month: "Jul", patients: 330 },
    { month: "Aug", patients: 350 },
    { month: "Sep", patients: 370 },
    { month: "Oct", patients: 400 },
    { month: "Nov", patients: 390 },
    { month: "Dec", patients: 420 },
  ];

  // === Recent Payments ===
  const paymentData = [
    { name: "Ravi Kumar", amount: "₹2,500", status: "Paid" },
    { name: "Neha Sharma", amount: "₹1,200", status: "Pending" },
    { name: "Amit Patel", amount: "₹3,000", status: "Paid" },
    { name: "Priya Verma", amount: "₹800", status: "Cancelled" },
    { name: "Vikram Singh", amount: "₹2,100", status: "Paid" },
  ];

  // === Helper: Status Color Map ===
  const getStatusClass = (status: string) => {
    switch (status) {
      case "Completed":
        return "bg-green-100 text-green-800";
      case "Progressing":
        return "bg-yellow-100 text-yellow-800";
      case "In a queue":
        return "bg-blue-100 text-blue-800";
      case "Cancelled":
        return "bg-red-100 text-red-800";
      case "Upcoming":
        return "bg-purple-100 text-purple-800";
      case "Not Available":
        return "bg-gray-200 text-gray-700";
      case "Available":
        return "bg-green-50 text-green-700";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8 overflow-y-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Welcome, Admin 👋</h1>
        <p className="text-gray-500 mt-1">Here’s an overview of today’s hospital activity.</p>
      </div>

      {/* === Top 5 Statistic Cards === */}
      

      {/* === Stats Cards with Graphs === */}
      <div className="mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
  {stats.map((item, index) => (
    <div
      key={index}
      className="relative bg-white rounded-2xl p-5 shadow-md border border-gray-100 overflow-hidden"
    >
      {/* Background Mini Chart */}
      <div className="absolute inset-0 opacity-30">
        <ResponsiveContainer width="100%" height="100%">
          <ReLineChart data={item.data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <Tooltip />
            <ReLine
              type="monotone"
              dataKey="value"
              stroke={item.color}
              strokeWidth={2}
              dot={false}
            />
          </ReLineChart>
        </ResponsiveContainer>
      </div>

      {/* Foreground Text */}
      <div className="relative z-10">
        <div className="text-4xl">{item.icon}</div>
        <h2 className="text-2xl font-bold text-gray-800 mt-2">{item.value}</h2>
        <p className="text-gray-600 font-medium">{item.title}</p>
        <p className="text-sm text-gray-500 mt-1">{item.subtitle}</p>
      </div>
    </div>
  ))}
</div>

      {/* === 6x6 Grid: Pie + Doctors + Appointments === */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Left: Appointments Status (Pie Chart) */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4">Appointments Status</h2>
          <div className="h-72">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={appointmentData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  label
                >
                  {appointmentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Center: Doctors Availability */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4">Doctors Availability</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="p-2">Doctor Name</th>
                  <th className="p-2">Specialty</th>
                  <th className="p-2">Availability</th>
                </tr>
              </thead>
              <tbody>
                {doctors.map((doc, index) => (
                  <tr key={index} className="border-b hover:bg-gray-50">
                    <td className="p-2 font-medium text-gray-800">{doc.name}</td>
                    <td className="p-2 text-gray-600">{doc.specialty}</td>
                    <td className="p-2">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          doc.availability === "Available"
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {doc.availability}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Recent Appointments */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4">Recent Appointments</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="p-2">Patient Name</th>
                  <th className="p-2">Doctor</th>
                  <th className="p-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {pateintStats.map((doc, index) => (
                  <tr key={index} className="border-b hover:bg-gray-50">
                    <td className="p-2 font-medium text-gray-800">{doc.name}</td>
                    <td className="p-2 text-gray-600">{doc.doctor}</td>
                    <td className="p-2">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusClass(
                          doc.availability
                        )}`}
                      >
                        {doc.availability}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* === Bottom 6x6 Grid: Patients Chart + Payments === */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Yearly Patients Chart */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4">Patients per Month (Yearly)</h2>
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={patientsYearData}>
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="patients" fill="#3B82F6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Recent Payments */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4">Recent Patient Payments</h2>
          <ul className="divide-y text-sm">
            {paymentData.map((p, index) => (
              <li key={index} className="py-3 flex justify-between items-center">
                <div>
                  <p className="font-medium text-gray-800">{p.name}</p>
                  <p className="text-gray-500 text-xs">{p.amount}</p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    p.status === "Paid"
                      ? "bg-green-100 text-green-700"
                      : p.status === "Pending"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {p.status}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default TempAdminDashboard;
