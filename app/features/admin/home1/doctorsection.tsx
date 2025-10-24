import React, { useState } from "react";
import {
  CalendarDays,
  ClipboardList,
  IndianRupee,
  Users,
  Clock,
} from "lucide-react";


const doctorInfo = {
  name: "Dr. Priya Sharma",
  specialization: "Gynecologist",
  education: "MBBS, MD (Obstetrics & Gynecology)",
  contact: "+91 98765 43210",
  email: "drpriya@hospital.com",
  profilePic:
    "https://cdn-icons-png.flaticon.com/512/4140/4140048.png", // you can replace this
};

// ====== TOP STATS ======
const stats = [
  {
    title: "Today's Appointments",
    value: 12,
    icon: <CalendarDays className="h-6 w-6 text-blue-500" />,
    bg: "bg-blue-50",
  },
  {
    title: "Total Appointments",
    value: 356,
    icon: <ClipboardList className="h-6 w-6 text-green-500" />,
    bg: "bg-green-50",
  },
  {
    title: "Total Revenue",
    value: "₹1,25,000",
    icon: <IndianRupee className="h-6 w-6 text-yellow-500" />,
    bg: "bg-yellow-50",
  },
  {
    title: "Active Patients",
    value: 48,
    icon: <Users className="h-6 w-6 text-purple-500" />,
    bg: "bg-purple-50",
  },
];

// ====== APPOINTMENT DATA ======
const todayAppointments = [
  { name: "Anita Sharma", time: "09:30 AM", type: "New Patient" },
  { name: "Ravi Mehta", time: "10:15 AM", type: "Follow Up" },
  { name: "Pooja Patel", time: "11:00 AM", type: "Consultation" },
  { name: "Drashti Joshi", time: "11:45 AM", type: "Urgent" },
  { name: "Anita Sharma", time: "09:30 AM", type: "New Patient" },
  { name: "Ravi Mehta", time: "10:15 AM", type: "Follow Up" },
  { name: "Pooja Patel", time: "11:00 AM", type: "Consultation" },
  { name: "Drashti Joshi", time: "11:45 AM", type: "Urgent" },
];

const weekAppointments = [
  {
    day: "Mon",
    date: "21",
    appointments: [
      { name: "Anita Sharma", time: "09:30 AM" },
      { name: "Ravi Mehta", time: "10:15 AM" },
      { name: "Rajesh", time: "11:45 AM" },
    ],
  },
  {
    day: "Tue",
    date: "22",
    appointments: [{ name: "Pooja Patel", time: "11:00 AM" }],
  },
  {
    day: "Wed",
    date: "23",
    appointments: [{ name: "Drashti Joshi", time: "11:45 AM" }],
  },
  {
    day: "Thu",
    date: "24",
    appointments: [
      { name: "Lorem ipsum", time: "2:45 AM" },
      { name: "Lorem ipsum", time: "3:15 AM" },
    ],
  },
  {
    day: "Fri",
    date: "25",
    appointments: [{ name: "Lorem ipsum", time: "2:45 AM" }],
  },
  {
    day: "Sat",
    date: "26",
    appointments: [
      { name: "Lorem ipsum", time: "2:45 AM" },
      { name: "Lorem ipsum", time: "3:15 AM" },
    ],
  },
  {
    day: "Sun",
    date: "27",
    appointments: [
      { name: "Lorem ipsum", time: "2:45 AM" },
      { name: "Lorem ipsum", time: "2:45 AM" },
      { name: "Lorem ipsum", time: "2:45 AM" },
    ],
  },
];

const monthAppointments: Record<
  string,
  { name: string; time: string; type: string }[]
> = {
  "2025-10-02": [
    { name: "Anita Sharma", time: "09:30 AM", type: "New Patient" },
  ],
  "2025-10-05": [{ name: "Ravi Mehta", time: "10:15 AM", type: "Follow Up" }],
  "2025-10-10": [
    { name: "Pooja Patel", time: "11:00 AM", type: "Consultation" },
  ],
  "2025-10-15": [{ name: "Drashti Joshi", time: "11:45 AM", type: "Urgent" }],
  "2025-10-23": [{ name: "Rohit Jain", time: "10:00 AM", type: "New Patient" }],
};

const tomorrowAppointments = todayAppointments.slice(0, 2);

// ====== HELPERS ======
const getBadgeColor = (type: string) => {
  switch (type) {
    case "New Patient":
      return "bg-blue-100 text-blue-700";
    case "Follow Up":
      return "bg-green-100 text-green-700";
    case "Consultation":
      return "bg-yellow-100 text-yellow-700";
    case "Urgent":
      return "bg-red-100 text-red-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

const tabOptions = [
  { name: "Today’s Appointments", count: todayAppointments.length },
  { name: "Tomorrow’s Appointments", count: tomorrowAppointments.length },
  { name: "This Week’s Appointments" },
  { name: "This Month’s Appointments" },
];

// ====== CALENDAR UTILS ======
const generateMonthDays = (year: number, month: number) => {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startDayOfWeek = firstDay.getDay(); // 0 (Sun) - 6 (Sat)

  const days: (number | null)[] = [];
  // Fill previous empty slots
  for (let i = 0; i < startDayOfWeek; i++) days.push(null);
  // Fill actual days
  for (let i = 1; i <= daysInMonth; i++) days.push(i);
  return days;
};

// ====== MAIN COMPONENT ======
const DoctorDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState(tabOptions[0].name);
  const today = new Date();
  const year = 2025;
  const month = 9; // October (0-based)
  const days = generateMonthDays(year, month);

  return (

    <>
    {/* === Doctor Profile Section === */}
      <div className="mb-10 bg-white rounded-2xl shadow-sm p-6 flex flex-col sm:flex-row items-center sm:items-start gap-6 border border-gray-100">
        <img
          src={doctorInfo.profilePic}
          alt={doctorInfo.name}
          className="w-28 h-28 rounded-full border-4 border-blue-100 object-cover"
        />
        <div className="flex-1">
          <h2 className="text-2xl font-bold text-gray-900">Welcome {doctorInfo.name}</h2>
          <p className="text-gray-600 text-sm">{doctorInfo.specialization}</p>
          <p className="text-gray-500 text-sm mt-1">{doctorInfo.education}</p>

          <div className="flex flex-wrap gap-4 mt-4 text-sm text-gray-700">
            <div className="flex items-center gap-2">
              <span>{doctorInfo.contact}</span>
            </div>
            <div className="flex items-center gap-2">
              <span>{doctorInfo.email}</span>
            </div>
          </div>
        </div>
        <button className="px-5 py-2 bg-blue-600 text-white text-sm rounded-lg shadow hover:bg-blue-700 transition">
          View Profile
        </button>
      </div>


    <div className="space-y-6">
      {/* === Top Stat Cards === */}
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


      {/* === Tabs === */}
      <div className="">
        <div className="w-full bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 text-center border-b border-gray-200">
            {tabOptions.map((tab) => (
              <button
                key={tab.name}
                onClick={() => setActiveTab(tab.name)}
                className={`relative py-3 px-4 text-sm font-semibold transition-all duration-300
                  ${
                    activeTab === tab.name
                      ? "text-blue-700 bg-blue-50 border-b-2 border-blue-600"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
              >
                {/* Tab Label */}
                <div className="flex flex-col items-center justify-center">
                  <span>{tab.name}</span>

                  {/* Badge count */}
                  {tab.count !== undefined && (
                    <span
                      className={`mt-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
                        activeTab === tab.name
                          ? "bg-blue-100 text-blue-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </div>

                {/* Animated underline indicator */}
                {activeTab === tab.name && (
                  <span className="absolute bottom-0 left-0 w-full h-[2px] bg-blue-600 transition-all duration-300" />
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* === Tab Content === */}
      <div className="p-6 bg-white rounded-2xl shadow-sm mb-10">
        {/* === TODAY === */}
        {activeTab === "Today’s Appointments" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {todayAppointments.map((apt, index) => (
              <div
                key={index}
                className="p-4 rounded-xl shadow-md hover:shadow-lg bg-white border border-gray-100 transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <p className="text-gray-900 font-semibold text-base">
                    {apt.name}
                  </p>
                  <div className="flex items-center gap-2 text-sm text-gray-600 mt-2">
                    <Clock className="w-4 h-4 text-gray-500" />
                    <span>{apt.time}</span>
                  </div>
                </div>

                <div className="mt-3">
                  <span
                    className={`inline-block text-xs font-semibold px-3 py-1 rounded-full ${getBadgeColor(
                      apt.type
                    )}`}
                  >
                    {apt.type}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* === TOMORROW === */}
        {activeTab === "Tomorrow’s Appointments" && (
          <div className="space-y-4">
            {tomorrowAppointments.map((apt, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 rounded-xl shadow-md hover:shadow-lg bg-white border-gray-100 transition-all duration-200"
              >
                <div>
                  <p className="text-gray-900 font-medium">{apt.name}</p>
                  <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                    <Clock className="w-4 h-4 text-gray-500" />
                    <span>{apt.time}</span>
                  </div>
                </div>
                <span
                  className={`text-xs font-semibold px-3 py-1 rounded-full ${getBadgeColor(
                    apt.type
                  )}`}
                >
                  {apt.type}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* === THIS WEEK === */}
        {activeTab === "This Week’s Appointments" && (
          <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
            {weekAppointments.map((day) => (
              <div
                key={day.date}
                className="p-3 bg-gray-50 rounded-xl shadow-sm flex flex-col"
              >
                <div className="text-center mb-2">
                  <p className="text-xs font-semibold text-gray-500">
                    {day.day}
                  </p>
                  <p className="text-sm font-bold text-gray-900">{day.date}</p>
                </div>

                <div className="flex flex-col gap-2 mt-1">
                  {day.appointments.length > 0 ? (
                    day.appointments.map((apt, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-2 bg-white rounded-lg shadow-sm text-xs"
                      >
                        <div className="flex flex-col">
                          <span className="font-medium text-gray-800">
                            {apt.name}
                          </span>
                          <span className="flex items-center gap-1 text-gray-500">
                            <Clock className="w-3 h-3 text-gray-400" />
                            {apt.time}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-400 text-xs mt-2 text-center">
                      No appointments
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* === THIS MONTH === */}
        {activeTab === "This Month’s Appointments" && (
          <div>
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              October 2025 Calendar
            </h3>

            {/* Weekday header */}
            <div className="grid grid-cols-7 gap-2 text-center font-medium text-gray-600 mb-2">
              <span>Sun</span>
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
            </div>

            {/* Calendar days */}
            <div className="grid grid-cols-7 gap-3">
              {days.map((day, i) => {
                const dateKey =
                  day !== null
                    ? `2025-10-${String(day).padStart(2, "0")}`
                    : null;
                const appointments = dateKey
                  ? monthAppointments[dateKey]
                  : null;

                return (
                  <div
                    key={i}
                    className={`min-h-[100px] rounded-lg flex flex-col p-2 text-sm transition-all duration-200 ${
                      day ? "bg-white shadow-sm hover:shadow-md" : "bg-gray-50"
                    }`}
                  >
                    <span className="text-gray-700 font-semibold mb-1">
                      {day || ""}
                    </span>

                    {appointments ? (
                      <div className="mt-1 space-y-1">
                        {appointments.map((apt, idx) => (
                          <div
                            key={idx}
                            className={`text-xs p-1 rounded ${getBadgeColor(apt.type)}`}
                          >
                            {apt.name} – {apt.time}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="flex-1"></div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
    </>
  );
};

export default DoctorDashboard;
