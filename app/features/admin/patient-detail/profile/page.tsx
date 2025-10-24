import React, { useState } from "react";
import OverviewStep from "./OverviewStep";
// import ProfileStep from "./profilestep";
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
        <AdminPageTitle title="Patient details" icon={UserRoundCog} />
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

       

       {/* Patient Info */}
      <div className="flex flex-row items-baseline flex-wrap gap-x-4 gap-y-1 w-full p-4">
        <div className="text-lg font-bold">Bhagyalakshmi</div>
        <span className="flex items-center gap-0.5 text-sm-m text-tertiary">
          <span className="font-semibold text-strong">Age :</span>
          <span className="text-secondary font-semibold">34 yrs</span>
        </span>
        <span className="flex items-center gap-0.5 text-sm-m text-tertiary">
          <span className="font-semibold text-strong">Mobile :</span>
          <span className="text-secondary font-semibold">8888888888</span>
        </span>
        <span className="flex items-center gap-0.5 text-sm-m text-tertiary">
          <span className="font-semibold text-strong">Scan EDD :</span>
          <span className="text-secondary font-semibold">Jul 20, 2025</span>
        </span>
        <span className="flex items-center gap-0.5 text-sm-m text-tertiary">
          <span className="font-semibold text-strong">Gest Age :</span>
          <span className="text-secondary font-semibold">39w 6d</span>
        </span>
      </div>

      {/* Tabs Content */}
      <div className="px-4">
        {activeTab === "Overview" && (
          <div>
            {/* <h2 className="text-lg font-semibold mb-2">Overview</h2>
            <p className="text-gray-600">Overview content goes here...</p> */}
            <OverviewStep></OverviewStep>
          </div>
        )}

        {activeTab === "Profile" && (
          <div>
            {/* <h2 className="text-lg font-semibold mb-2">Profile</h2>
            <p className="text-gray-600">Profile content goes here...</p> */}
            <ProfileStep></ProfileStep>
          </div>
        )}

        {activeTab === "Medical History" && (
          <div>
            {/* <h2 className="text-lg font-semibold mb-2">Medical History</h2>
            <p className="text-gray-600">Medical history content goes here...</p> */}
            <MedicalHistoryStep></MedicalHistoryStep>
          </div>
        )}

        {activeTab === "Visit" && (
          <div>
            {/* <h2 className="text-lg font-semibold mb-2">Visit</h2>
            <p className="text-gray-600">Visit content goes here...</p> */}
            <AncStep></AncStep>
          </div>
        )}
      </div>
    </div>
  );
};

export default PatientTabs;
