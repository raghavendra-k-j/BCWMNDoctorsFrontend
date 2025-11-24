import React, { act, Activity, useState } from "react";
import {
  CalendarDays,
  ClipboardList,
  IndianRupee,
  Info,  Mail,
  MapPin,
  UsersRound,
  FileText,
  UserCheck,
  HeartPulse,
  RefreshCcw,
  Users,
  ClipboardCheck,
  ClipboardClock,
  Phone 
} from "lucide-react";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
  Bar,
  BarChart,
  XAxis,
  YAxis,
  Area,
  AreaChart,
} from "recharts";
import { useNavigate } from "react-router-dom";
import { useSessionStore } from "@/features/session/context";

type TabType = "week" | "month" | "date";

const TempDoctorDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>("week");
  const [selectedDate, setSelectedDate] = useState<string>("");
  const sessionStore = useSessionStore();
  const actor = sessionStore.adminUser;

  // Dummy data
  const appointments = [
    { date: "2025-10-14", patients: 8 },
    { date: "2025-10-15", patients: 10 },
    { date: "2025-10-16", patients: 12 },
    { date: "2025-10-17", patients: 9 },
    { date: "2025-10-18", patients: 11 },
    { date: "2025-10-05", patients: 5 },
    { date: "2025-09-29", patients: 7 },
  ];

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    if (tab !== "date") setSelectedDate("");
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedDate(e.target.value);
  };

  const today = new Date();
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - today.getDay());
  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  let filteredData: any[] = [];
  if (activeTab === "week") {
    filteredData = appointments.filter(
      (apt) => new Date(apt.date) >= startOfWeek
    );
  } else if (activeTab === "month") {
    filteredData = appointments.filter(
      (apt) => new Date(apt.date) >= startOfMonth
    );
  } else if (activeTab === "date" && selectedDate) {
    filteredData = appointments.filter((apt) => apt.date === selectedDate);
  }

  const handleSeeList = (date: string) => {
    navigate(`/admin/appointments`);
  };

  // const stats = [
  //   {
  //     title: "Total Patients",
  //     value: "9",
  //     icon: <Users className="text-[#00bcd4]" />,
  //   },
  //   {
  //     title: "Total Appointments Completed",
  //     value: "3",
  //     icon: <ClipboardCheck className="text-[#4caf50]" />,
  //   },
  //   {
  //     title: "Today's Revenue",
  //     value: "2",
  //     icon: <IndianRupee className="text-[#ff9800]" />,
  //   },
  //   {
  //     title: "Today's Online Appointments",
  //     value: "2",
  //     icon: <ClipboardClock  className="text-[#ff9800]" />,
  //   },
  // ];

   const stats = [
    {
      title: "Total Patients",
      value: "9",
      icon: <Users className="text-[#00bcd4]" />,
      data: [
        { value: 4 },
        { value: 6 },
        { value: 8 },
        { value: 7 },
        { value: 9 },
        { value: 8 },
      ],
      color: "#00bcd4",
    },
    {
      title: "Appointments Completed",
      value: "3",
      icon: <ClipboardCheck className="text-[#4caf50]" />,
      data: [
        { value: 2 },
        { value: 3 },
        { value: 2 },
        { value: 4 },
        { value: 3 },
        { value: 5 },
      ],
      color: "#4caf50",
    },
    {
      title: "Today's Revenue",
      value: "₹12,500",
      icon: <IndianRupee className="text-[#ff9800]" />,
      data: [
        { value: 5 },
        { value: 6 },
        { value: 8 },
        { value: 10 },
        { value: 9 },
        { value: 11 },
      ],
      color: "#ff9800",
    },
    {
      title: "Online Appointments",
      value: "2",
      icon: <ClipboardClock className="text-[#3f51b5]" />,
      data: [
        { value: 1 },
        { value: 3 },
        { value: 2 },
        { value: 4 },
        { value: 3 },
        { value: 5 },
      ],
      color: "#3f51b5",
    },
  ];

  const todayAppointments = [
    {
      name: "Anita Sharma",
      reason: "Consultation",
      time: "09:30 AM",
      status: "Ongoing",
    },
    {
      name: "Ravi Mehta",
      reason: "Follow-up",
      time: "10:15 AM",
      status: "Scheduled",
    },
    {
      name: "Pooja Patel",
      reason: "Check-up",
      time: "11:00 AM",
      status: "Scheduled",
    },
  ];

  const nextPatients = [
    {
      patient_name: "Anita Sharma",
      reason: "Consultation",
      join_call: "09:30 AM",
      reports: "/files/report1.pdf",
    },
  ];

  const chartData = [
    { name: "Scheduled", value: 10 },
    { name: "Completed", value: 5 },
    { name: "Cancelled", value: 2 },
    { name: "Rescheduled", value: 3 },
  ];

  const COLORS = ["#3b82f6", "#22c55e", "#f97316", "#14b8a6"];

  return (
    <div className="space-y-6 bg-gray-50 min-h-screen mb-10 p-4">
      {/* === Doctor Profile === */}
      <div className="bg-[#6050bf] rounded-xl shadow p-6 flex flex-col gap-6">
        {/* === Doctor Profile Row === */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-5 w-full">
          {/* Left: Doctor Info */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
            <img
              src="https://cdn-icons-png.flaticon.com/512/2922/2922510.png"
              alt="Doctor"
              className="w-24 h-24 rounded-full border-4 border-white shadow-md object-cover"
            />
            <div className="text-center sm:text-left">
              <h2 className="text-xl font-semibold text-white">
                Welcome Dr. {actor.fullName}
              </h2>
              <p className="text-sm text-white/90">
                MBBS, MD (General Medicine)
              </p>
              <p className="text-sm mb-2 text-white/90">
                Senior Consultant — 10+ years experience
              </p>
              <div className="flex flex-wrap justify-center sm:justify-start gap-4 text-sm mt-2">
                <span className="flex items-center gap-1 text-white/90">
                  <Phone size={15} /> +91 98765 43210
                </span>
                <span className="flex items-center gap-1 text-white/90">
                  <Mail size={15} /> dr.rajesh@clinic.com
                </span>
                <span className="flex items-center gap-1 text-white/90">
                  <MapPin size={15} /> Bangalore, India
                </span>
              </div>
            </div>
          </div>

          {/* Right: Last Updated */}
          <div className="flex items-center gap-1 text-white/80 text-sm mt-2 sm:mt-0">
            <RefreshCcw className="w-3 h-3" />
            <span>Last updated at 5.27PM</span>
          </div>
        </div>
      </div>
      
       {/* Stat Blocks */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((item, index) => (
          <div
            key={index}
            className="relative bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden h-44 p-6 hover:shadow-md transition-shadow"
          >
            {/* Background Chart */}
            <div className="absolute inset-0 opacity-30">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={item.data}>
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke={item.color}
                    fill={item.color}
                    fillOpacity={0.3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Foreground Content */}
            <div className="relative z-10 flex flex-col justify-between h-full">
              <div className="flex items-center justify-between">
                <div className="p-3 bg-gray-100 rounded-xl">{item.icon}</div>
                <h2 className="text-3xl font-extrabold text-gray-800">
                  {item.value}
                </h2>
              </div>

              <p className="text-gray-700 font-medium mt-2">{item.title}</p>
            </div>
          </div>
        ))}
      </div>
      

      {/* === Appointment Overview === */}
      <div className="grid grid-cols-4 sm:grid-cols-4 lg:grid-cols-3 gap-4">
        {/* ---- Today's Online Appointments ---- */}
        <div className="bg-white rounded-xl shadow p-4 h-[270px] overflow-y-auto">
          <div className="flex justify-between items-center mb-2">
            <h2 className="font-semibold text-gray-800 text-lg">
              Today's Online Appointments
            </h2>
            <button className="text-xs text-blue-600 font-medium hover:underline">
              See All
            </button>
          </div>

          <div className="divide-y">
            {todayAppointments.map((apt, idx) => (
              <div key={idx} className="py-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-gray-900 text-sm">
                      {apt.name}
                    </p>
                    <Info className="w-3.5 h-3.5 text-blue-500 cursor-pointer" />
                  </div>
                  <span className="text-xs text-gray-600">{apt.time}</span>
                </div>
                <p className="text-xs text-gray-600">{apt.reason}</p>
                <span
                  className={`inline-block mt-1 text-[10px] font-medium px-2 py-0.5 rounded-full ${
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
        <div className="bg-white rounded-xl shadow p-4 h-[270px] overflow-y-auto">
          <h2 className="font-semibold  text-gray-800 text-lg">
            Next Patient Details
          </h2>
          {nextPatients.map((apt, idx) => (
            <div key={idx} className="py-2 text-sm">
              <div className="flex justify-between items-center mb-1">
                <div className="flex items-center gap-2">
                  <p className="font-bold text-md text-gray-900">
                    {apt.patient_name}
                  </p>
                  <Info className="w-3.5 h-3.5 text-blue-500 cursor-pointer" />
                </div>
                <span className="text-xs text-gray-600">{apt.reason}</span>
              </div>
              <p className="mb-4 mt-4">
                {/* <span className="font-medium text-md pt-2 pb-2">Join Meeting:</span>{" "} */}
                <button className="cursor-pointer text-md bg-[#6050bf] px-3 py-1 rounded-lg text-white inline-flex items-center gap-2 hover:bg-[#4a3ecf] transition-colors">
                  <Phone className="w-4 h-4 text-white" />
                  Click to Join
                </button>
              </p>
              <p className="mb-2 pt-1 pb-1">
                {/* <span className="font-medium text-md">Reports:</span>{" "} */}
                {apt.reports ? (
                  <button
                    onClick={() =>
                      window.open(apt.reports, "_blank", "noopener,noreferrer")
                    }
                    className="cursor-pointer text-md border border-[#6050bf] text-[#6050bf] p-1 rounded-lg inline-flex items-center gap-2 hover:bg-[#6050bf] hover:text-white transition-colors"
                  >
                    <FileText size={16} />
                    View PDF
                  </button>
                ) : (
                  <span className="text-gray-500">No report available</span>
                )}
              </p>
              <p className="text-md">Reason for visit : Lorem, ipsum dolor sit amet consectetur adipisicing elit. Nulla aspernatur illo, neque tempora cumque sit quidem facilis voluptatibus, officiis.</p>
            </div>
          ))}
        </div>

          {/* ---- Today's Appointment Summary ---- */}
          <div className="bg-white rounded-xl shadow p-5 flex flex-col gap-6">
            {/* === Centered Title === */}
            <h2 className="font-semibold text-gray-800 text-lg text-left">
              Today's Appointment Summary
            </h2>

            {/* === Content: Pie Chart Left + Data Right === */}
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
              {/* === Left: Pie Chart === */}
              <div className="w-full sm:w-1/2 h-[175px] flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={35}
                      outerRadius={55}
                      paddingAngle={3}
                      dataKey="value"
                      label={({ value }) => `${value}`}
                      labelLine={false}
                    >
                      {chartData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* === Right: Data Summary === */}
              <div className="w-full sm:w-1/2">
                <ul className="space-y-2">
                  {chartData.map((item, index) => (
                    <li
                      key={index}
                      className="flex items-center justify-between border-b last:border-none pb-1"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: COLORS[index % COLORS.length] }}
                        ></span>
                        <span className="text-gray-700">{item.name}</span>
                      </div>
                      <span className="font-medium text-gray-900">{item.value}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
      </div>

      {/* ---- Revenue Overview + Upcoming Appointments ---- */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* ---- Revenue Overview ---- */}
        <div className="bg-white rounded-xl shadow p-4 h-[250px]">
          <h2 className="font-semibold text-gray-800 mb-3 text-lg">
            Revenue Overview
          </h2>
          <div className="w-full h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={[
                  { name: "Mon", revenue: 20000 },
                  { name: "Tue", revenue: 32000 },
                  { name: "Wed", revenue: 28000 },
                  { name: "Thu", revenue: 35000 },
                  { name: "Fri", revenue: 40000 },
                  { name: "Sat", revenue: 30000 },
                  { name: "Sun", revenue: 37000 },
                ]}
                margin={{ top: 10, right: 20, left: -10, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  opacity={0.4}
                />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#6b7280", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  ticks={[10000, 20000, 30000, 40000, 50000]}
                  tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`}
                  tick={{ fill: "#6b7280", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: "#f3f4f6" }}
                  formatter={(value) => [
                    `₹${value.toLocaleString()}`,
                    "Revenue",
                  ]}
                />
                <Bar
                  dataKey="revenue"
                  radius={[8, 8, 0, 0]}
                  barSize={28}
                  fill="#3b82f6"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ---- Upcoming Online Appointments ---- */}
        <div className="bg-white rounded-xl shadow p-5">
          <h2 className="font-semibold text-gray-800 mb-4 text-lg md:text-base">
            Upcoming Online Appointments
          </h2>

          {/* --- Tabs --- */}
          <div className="flex flex-wrap gap-2 mb-4">
            {[
              { id: "week", label: "This Week" },
              { id: "month", label: "This Month" },
              { id: "date", label: "Select Date" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id as TabType)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? "bg-blue-600 text-white shadow"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {tab.label}
              </button>
            ))}

            {activeTab === "date" && (
              <input
                type="date"
                value={selectedDate}
                onChange={handleDateChange}
                className="border rounded-lg px-3 py-1.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-400 ml-2"
              />
            )}
          </div>

          {/* --- Table --- */}
          <div className="overflow-x-auto">
            <table className="min-w-full border border-gray-300 rounded-lg text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border px-4 py-2 text-left">Date</th>
                  <th className="border px-4 py-2 text-center">
                    # of Patients
                  </th>
                  <th className="border px-4 py-2 text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.length > 0 ? (
                  filteredData.map((item, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="border px-4 py-2">{item.date}</td>
                      <td className="border px-4 py-2 text-center">
                        {item.patients}
                      </td>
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
                    <td
                      colSpan={3}
                      className="border px-4 py-4 text-center text-gray-500"
                    >
                      No appointments found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TempDoctorDashboard;
