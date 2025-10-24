// src/pages/AdminPanel.tsx
import React, { useState } from "react";
import DoctorSection from "./doctorsection";
import Patientsection from "./patientsection";
import Frontdesksection from "./frontdesksecdtion";

type TabType = "doctor" | "patient" | "frontdesk";

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState<TabType>("doctor");

  return (
    <div className="flex h-screen bg-gray-50 text-gray-800">
      {/* Left-side Tabs */}
      {/* <div className="w-56 bg-white border-r shadow-md flex flex-col">
        <div className="p-4 border-b text-lg font-semibold text-indigo-600">
          Admin Panel
        </div>

        <nav className="flex-1 p-2 space-y-2">
          <TabButton
            label="Doctor"
            isActive={activeTab === "doctor"}
            onClick={() => setActiveTab("doctor")}
          />
          <TabButton
            label="Patient"
            isActive={activeTab === "patient"}
            onClick={() => setActiveTab("patient")}
          />
          <TabButton
            label="Front Desk"
            isActive={activeTab === "frontdesk"}
            onClick={() => setActiveTab("frontdesk")}
          />
        </nav>
      </div> */}

      {/* Right-side Content */}
      <div className="flex-1 p-6 overflow-y-auto">
        {activeTab === "doctor" && <DoctorSection></DoctorSection>}
        {activeTab === "patient" && <Patientsection></Patientsection>}
        {activeTab === "frontdesk" && <Frontdesksection></Frontdesksection>}
      </div>
    </div>
  );
}

/* -------------------------------
   Tab Button Component
--------------------------------*/
type TabButtonProps = {
  label: string;
  isActive: boolean;
  onClick: () => void;
};

function TabButton({ label, isActive, onClick }: TabButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left px-4 py-2 rounded-md font-medium transition 
        ${
          isActive
            ? "bg-indigo-100 text-indigo-700"
            : "text-gray-700 hover:bg-gray-100"
        }`}
    >
      {label}
    </button>
  );
}
