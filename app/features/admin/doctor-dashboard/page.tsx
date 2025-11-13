// src/pages/AdminPanel.tsx
import React, { useState } from "react";
import DoctorSection from "../dashboard/temp-doctor-dashboard";

type TabType = "doctor" | "patient" | "frontdesk";

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState<TabType>("doctor");

  return (
    <div className="flex h-screen bg-gray-50 text-gray-800">

      {/* Right-side Content */}
      <div className="flex-1 p-4 overflow-y-auto">
        {activeTab === "doctor" && <DoctorSection></DoctorSection>}
      </div>
    </div>
  );
}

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
