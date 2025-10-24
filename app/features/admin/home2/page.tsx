import React, { useState } from "react";
import Doctorprofile from "./doctorprofile";

function Page() {
  const [activeTab, setActiveTab] = useState("Doctor");

  const tabs = ["Doctor", "Patient", "Front Desk"];

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h1>

      {/* === Tabs === */}
      <div className="flex space-x-4 border-b border-gray-200 mb-6">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`pb-2 px-4 text-sm font-medium transition-all ${
              activeTab === tab
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* === Tab Content === */}
      <div className="bg-white p-6 rounded-xl shadow-sm">
        {activeTab === "Doctor" && (
          <div>
            <Doctorprofile></Doctorprofile>
          </div>
        )}

        {activeTab === "Patient" && (
          <div>
            <h2 className="text-lg font-semibold mb-2">Patient Info</h2>
            <p>Rahul Verma — Follow-up Consultation</p>
            <p>Contact: +91 91234 56789</p>
          </div>
        )}

        {activeTab === "Front Desk" && (
          <div>
            <h2 className="text-lg font-semibold mb-2">Front Desk Info</h2>
            <p>Anjali Mehta — Appointment Management</p>
            <p>Contact: +91 99887 77665</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Page;
