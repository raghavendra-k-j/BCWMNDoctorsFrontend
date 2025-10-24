import React, { useState } from "react";
import { Clock, IndianRupee } from "lucide-react";

type Appointment = {
  name: string;
  time: string;
  type: string;
};

type Doctor = {
  id: number;
  name: string;
  education: string;
  specialization: string;
  revenue: number;
  todayAppointments: Appointment[];
  tomorrowAppointments: Appointment[];
  monthAppointments: { [key: string]: Appointment[] };
};

const DoctorProfile: React.FC = () => {
  const doctors: Doctor[] = [
    {
      id: 1,
      name: "Dr. Priya Sharma",
      education: "MBBS, MD (Gynecology)",
      specialization: "Gynecologist",
      revenue: 45000,
      todayAppointments: [
        { name: "Patient A", time: "09:00 AM", type: "Consultation" },
        { name: "Patient B", time: "10:30 AM", type: "Follow Up" },
      ],
      tomorrowAppointments: [
        { name: "Patient C", time: "09:30 AM", type: "Consultation" },
      ],
      monthAppointments: {
        "2025-10-02": [
          { name: "Patient A", time: "09:30 AM", type: "Consultation" },
        ],
        "2025-10-05": [
          { name: "Patient B", time: "10:15 AM", type: "Follow Up" },
        ],
        "2025-10-10": [
          { name: "Patient C", time: "11:00 AM", type: "Consultation" },
        ],
      },
    },

    {
      id: 2,
      name: "Dr. Priya Sharma",
      education: "MBBS, MD (Gynecology)",
      specialization: "Gynecologist",
      revenue: 45000,
      todayAppointments: [
        { name: "Patient A", time: "09:00 AM", type: "Consultation" },
        { name: "Patient B", time: "10:30 AM", type: "Follow Up" },
      ],
      tomorrowAppointments: [
        { name: "Patient C", time: "09:30 AM", type: "Consultation" },
      ],
      monthAppointments: {
        "2025-10-02": [
          { name: "Patient A", time: "09:30 AM", type: "Consultation" },
        ],
        "2025-10-05": [
          { name: "Patient B", time: "10:15 AM", type: "Follow Up" },
        ],
        "2025-10-10": [
          { name: "Patient C", time: "11:00 AM", type: "Consultation" },
        ],
      },
    },

    {
      id: 3,
      name: "Dr. Priya Sharma",
      education: "MBBS, MD (Gynecology)",
      specialization: "Gynecologist",
      revenue: 45000,
      todayAppointments: [
        { name: "Patient A", time: "09:00 AM", type: "Consultation" },
        { name: "Patient B", time: "10:30 AM", type: "Follow Up" },
      ],
      tomorrowAppointments: [
        { name: "Patient C", time: "09:30 AM", type: "Consultation" },
      ],
      monthAppointments: {
        "2025-10-02": [
          { name: "Patient A", time: "09:30 AM", type: "Consultation" },
        ],
        "2025-10-05": [
          { name: "Patient B", time: "10:15 AM", type: "Follow Up" },
        ],
        "2025-10-10": [
          { name: "Patient C", time: "11:00 AM", type: "Consultation" },
        ],
      },
    },

    {
      id: 4,
      name: "Dr. Priya Sharma",
      education: "MBBS, MD (Gynecology)",
      specialization: "Gynecologist",
      revenue: 45000,
      todayAppointments: [
        { name: "Patient A", time: "09:00 AM", type: "Consultation" },
        { name: "Patient B", time: "10:30 AM", type: "Follow Up" },
      ],
      tomorrowAppointments: [
        { name: "Patient C", time: "09:30 AM", type: "Consultation" },
      ],
      monthAppointments: {
        "2025-10-02": [
          { name: "Patient A", time: "09:30 AM", type: "Consultation" },
        ],
        "2025-10-05": [
          { name: "Patient B", time: "10:15 AM", type: "Follow Up" },
        ],
        "2025-10-10": [
          { name: "Patient C", time: "11:00 AM", type: "Consultation" },
        ],
      },
    },
  ];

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

  const tabs = ["Today", "Tomorrow", "Revenue", "Calendar"];
  const [selectedDoctor, setSelectedDoctor] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<string>("Today");

  const handleDoctorClick = (id: number) => {
    setSelectedDoctor(id);
    setActiveTab("Today");
  };

  const doctor = doctors.find((d) => d.id === selectedDoctor);

  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const generateDays = (year: number, month: number) => {
    const date = new Date(year, month, 1);
    const days = [];
    while (date.getMonth() === month) {
      days.push(date.getDate());
      date.setDate(date.getDate() + 1);
    }
    return days;
  };

  return (
    <div className="p-6 bg-gray-50">
      {!selectedDoctor ? (
        <>
          <h1 className="text-2xl font-bold text-gray-800 mb-6">Doctors</h1>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {doctors.map((doc) => (
              <div
                key={doc.id}
                onClick={() => handleDoctorClick(doc.id)}
                className="bg-white p-5 rounded-xl shadow-md hover:shadow-lg border border-gray-100 transition-all duration-200 cursor-pointer"
              >
                <div className="h-24 w-24 mx-auto bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-2xl font-semibold mb-4">
                  {doc.name.split(" ")[1]?.charAt(0) || "D"}
                </div>
                <h2 className="text-lg font-semibold text-gray-800 text-center">
                  {doc.name}
                </h2>
                <p className="text-sm text-gray-500 text-center mt-1">
                  {doc.education}
                </p>
                <p className="text-sm text-blue-600 text-center font-medium mt-2">
                  {doc.specialization}
                </p>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          {/* Doctor Info */}
          <div className="bg-white p-6 rounded-xl shadow-md border-gray-100 mb-6">
            <h1 className="text-2xl font-bold text-gray-800">{doctor.name}</h1>
            <p className="text-gray-600 mt-1">{doctor.education}</p>
            <p className="text-blue-600 font-medium mt-1">
              {doctor.specialization}
            </p>
          </div>

          {/* Tabs */}
          <div className="flex space-x-4 mb-4">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-lg font-medium transition ${
                  activeTab === tab
                    ? "bg-blue-600 text-white"
                    : "bg-white text-gray-700 border border-gray-200"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
            {/* Today */}
            {activeTab === "Today" && (
              <div className="space-y-4">
                {doctor.todayAppointments.map((apt, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between p-4 rounded-xl shadow hover:shadow-lg border border-gray-100"
                  >
                    <div>
                      <p className="font-medium">{apt.name}</p>
                      <div className="flex items-center gap-2 text-gray-600 text-sm">
                        <Clock className="w-4 h-4 text-gray-500" />
                        <span>{apt.time}</span>
                      </div>
                    </div>
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${getBadgeColor(
                        apt.type
                      )}`}
                    >
                      {apt.type}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Tomorrow */}
            {activeTab === "Tomorrow" && (
              <div className="space-y-4">
                {doctor.tomorrowAppointments.map((apt, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between p-4 rounded-xl shadow hover:shadow-lg border border-gray-100"
                  >
                    <div>
                      <p className="font-medium">{apt.name}</p>
                      <div className="flex items-center gap-2 text-gray-600 text-sm">
                        <Clock className="w-4 h-4 text-gray-500" />
                        <span>{apt.time}</span>
                      </div>
                    </div>
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${getBadgeColor(
                        apt.type
                      )}`}
                    >
                      {apt.type}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Revenue */}
            {activeTab === "Revenue" && (
              <div className="flex items-center gap-4 text-2xl font-bold text-green-600">
                <IndianRupee className="w-6 h-6" />
                <span>{doctor.revenue.toLocaleString()}</span>
              </div>
            )}

            {/* Calendar */}
            {activeTab === "Calendar" && (
              <div className="space-y-6">
                <h2>Calender</h2>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default DoctorProfile;
