import React, { useState } from "react";
import OverviewStep from "./OverviewStep";
import medicalhistorystep from "./MedicalHistoryStep";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { UserRoundCog } from "lucide-react";
import MedicalHistoryStep from "./MedicalHistoryStep";
import ProfileStep from "./ProfileStep";
import AncStep from "./AncStep";

const PatientTabs: React.FC = () => {
  const [activeTab, setActiveTab] = useState("Overview");

  const tabs = ["Overview", "Profile", "Medical History", "Visit"];

  return (
    
    <div className="w-full">

      <AdminHeaderContainer>
          <div className="flex items-center justify-between w-full flex-wrap gap-y-2">
            {/* Left Side - Title */}
            <AdminPageTitle title="Patient details" icon={UserRoundCog} />

            {/* Right Side - Patient Info */}
            <div className="flex items-center gap-x-6 whitespace-nowrap overflow-x-auto text-sm">
              <div className="text-lg font-bold text-strong">Bhagyalakshmi</div>

              <div className="flex items-center gap-x-2 text-tertiary">
                <span className="font-semibold text-strong">Age:</span>
                <span className="text-secondary font-semibold">34 yrs</span>
              </div>

              <div className="flex items-center gap-x-2 text-tertiary">
                <span className="font-semibold text-strong">Mobile:</span>
                <span className="text-secondary font-semibold">8888888888</span>
              </div>

              <div className="flex items-center gap-x-2 text-tertiary">
                <span className="font-semibold text-strong">Scan EDD:</span>
                <span className="text-secondary font-semibold">Jul 20, 2025</span>
              </div>

              <div className="flex items-center gap-x-2 text-tertiary">
                <span className="font-semibold text-strong">Gest Age:</span>
                <span className="text-secondary font-semibold">39w 6d</span>
              </div>
            </div>
          </div>
        </AdminHeaderContainer>


      {/* Tabs Header */}
      <div className="flex border-b border-gray-300">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-3 text-sm font-medium transition-colors duration-200 ${
              activeTab === tab
                ? "border-b-2 border-blue-600 text-blue-600"
                : "text-gray-600 hover:text-blue-600"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      
      {/* Tabs Content */}
      <div className="px-4">
        {activeTab === "Overview" && (
          <div>
            <OverviewStep></OverviewStep>
          </div>
        )}

        {activeTab === "Profile" && (
          <div>
            <ProfileStep></ProfileStep>
          </div>
        )}

        {activeTab === "Medical History" && (
          <div>
            <MedicalHistoryStep></MedicalHistoryStep>
          </div>
        )}

        {activeTab === "Visit" && (
          <div>
            <AncStep></AncStep>
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientTabs;
