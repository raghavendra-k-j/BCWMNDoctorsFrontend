import React from "react";
import {
  CalendarDays,
  CheckCircle,
  Clock,
  DollarSign,
  Users,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

function TempReceptionistDashboard() {
  // === Stats Data ===
  const stats = [
    {
      title: "Today's Appointments",
      value: 18,
      icon: <CalendarDays className="w-8 h-8 text-blue-500" />,
      color: "#3b82f6",
      subtitle: "Scheduled for today",
    },
    {
      title: "Pending Confirmations",
      value: 5,
      icon: <Clock className="w-8 h-8 text-orange-500" />,
      color: "#f97316",
      subtitle: "Awaiting confirmation",
    },
    {
      title: "Checked-in Patients",
      value: 12,
      icon: <CheckCircle className="w-8 h-8 text-green-500" />,
      color: "#22c55e",
      subtitle: "Arrived and checked-in",
    },
    {
      title: "Today's Revenue",
      value: "₹45,000",
      icon: <DollarSign className="w-8 h-8 text-purple-500" />,
      color: "#8b5cf6",
      subtitle: "From appointments",
    },
  ];

  // === Today's Appointments ===
  const todaysAppointments = [
    {
      id: 1,
      patientName: "Ravi Kumar",
      doctor: "Dr. Ramesh Mehta",
      time: "09:00 AM",
      status: "Checked-in",
      type: "Consultation",
    },
    {
      id: 2,
      patientName: "Priya Sharma",
      doctor: "Dr. Anita Rao",
      time: "09:30 AM",
      status: "In Progress",
      type: "Follow-up",
    },
    {
      id: 3,
      patientName: "Amit Patel",
      doctor: "Dr. Vikram Patel",
      time: "10:00 AM",
      status: "Scheduled",
      type: "Check-up",
    },
    {
      id: 4,
      patientName: "Neha Singh",
      doctor: "Dr. Saira Khan",
      time: "10:30 AM",
      status: "Scheduled",
      type: "Consultation",
    },
    {
      id: 5,
      patientName: "Vikram Joshi",
      doctor: "Dr. John Dsouza",
      time: "11:00 AM",
      status: "Scheduled",
      type: "Follow-up",
    },
  ];

  // === Recent Activities ===
  const recentActivities = [
    {
      id: 1,
      action: "Appointment Booked",
      patient: "Ravi Kumar",
      doctor: "Dr. Ramesh Mehta",
      time: "2 hours ago",
      type: "success",
    },
    {
      id: 2,
      action: "Patient Checked-in",
      patient: "Priya Sharma",
      doctor: "Dr. Anita Rao",
      time: "1 hour ago",
      type: "info",
    },
    {
      id: 3,
      action: "Appointment Cancelled",
      patient: "Amit Patel",
      doctor: "Dr. Vikram Patel",
      time: "30 mins ago",
      type: "warning",
    },
    {
      id: 4,
      action: "Payment Received",
      patient: "Neha Singh",
      doctor: "Dr. Saira Khan",
      time: "15 mins ago",
      type: "success",
    },
  ];

  // === Weekly Appointments Chart ===
  const weeklyData = [
    { day: "Mon", appointments: 15 },
    { day: "Tue", appointments: 18 },
    { day: "Wed", appointments: 12 },
    { day: "Thu", appointments: 20 },
    { day: "Fri", appointments: 16 },
    { day: "Sat", appointments: 8 },
    { day: "Sun", appointments: 5 },
  ];

  // === Appointment Status Pie Chart ===
  const statusData = [
    { name: "Scheduled", value: 8, color: "#3b82f6" },
    { name: "Checked-in", value: 6, color: "#22c55e" },
    { name: "In Progress", value: 3, color: "#f97316" },
    { name: "Completed", value: 1, color: "#8b5cf6" },
  ];

  // === Helper Functions ===
  const getStatusClass = (status: string) => {
    switch (status) {
      case "Scheduled":
        return "bg-blue-100 text-blue-800";
      case "Checked-in":
        return "bg-green-100 text-green-800";
      case "In Progress":
        return "bg-yellow-100 text-yellow-800";
      case "Completed":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "success":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "warning":
        return <Clock className="w-4 h-4 text-orange-500" />;
      case "info":
        return <Users className="w-4 h-4 text-blue-500" />;
      default:
        return <CheckCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8 overflow-y-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Welcome, Receptionist 👋</h1>
        <p className="text-gray-500 mt-1">
          Manage appointments and patient check-ins efficiently.
        </p>
        <div className="mt-4">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-orange-100 text-orange-800">
            <Clock className="w-4 h-4 mr-1" />
            Not Reviewed by Manager
          </span>
        </div>
      </div>

      {/* Remove Quick Actions */}

      {/* Stats Cards */}
      <div className="mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((item, index) => (
          <div
            key={index}
            className="bg-white rounded-2xl p-6 shadow-md border border-gray-100 hover:shadow-lg transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="text-3xl">{item.icon}</div>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-1">{item.value}</h2>
            <p className="text-gray-600 font-medium">{item.title}</p>
            <p className="text-sm text-gray-500 mt-1">{item.subtitle}</p>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Today's Appointments */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4">Today's Appointments</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="text-left text-gray-500 border-b">
                  <th className="p-3">Patient Name</th>
                  <th className="p-3">Doctor</th>
                  <th className="p-3">Time</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {todaysAppointments.map((apt) => (
                  <tr key={apt.id} className="border-b hover:bg-gray-50">
                    <td className="p-3 font-medium text-gray-800">{apt.patientName}</td>
                    <td className="p-3 text-gray-600">{apt.doctor}</td>
                    <td className="p-3 text-gray-600">{apt.time}</td>
                    <td className="p-3 text-gray-600">{apt.type}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusClass(
                          apt.status
                        )}`}
                      >
                        {apt.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Activities */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4">Recent Activities</h2>
          <div className="space-y-4">
            {recentActivities.map((activity) => (
              <div key={activity.id} className="flex items-start gap-3">
                <div className="mt-1">{getActivityIcon(activity.type)}</div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-800">
                    {activity.action}
                  </p>
                  <p className="text-xs text-gray-600">
                    {activity.patient} • {activity.doctor}
                  </p>
                  <p className="text-xs text-gray-500">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Appointments Chart */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4">Weekly Appointments Overview</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyData}>
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="appointments" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Appointment Status Pie Chart */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-4">Today's Appointment Status</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TempReceptionistDashboard;
