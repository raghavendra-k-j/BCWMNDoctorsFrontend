import React from "react";
import { NavLink, Outlet, useParams } from "react-router-dom";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { UserRoundCog } from "lucide-react";

const tabs = [
  { name: "Overview", path: "overview" },
  { name: "Profile", path: "profile" },
  { name: "Medical History", path: "medical-history" },
  { name: "Visit", path: "visit" },
];

export default function PatientDetailShell() {
  const { patientId } = useParams();
  return (
    <div className="w-full">
      {/* Header */}
      <AdminHeaderContainer>
        <div className="flex items-center justify-between w-full flex-wrap gap-y-2">
          <AdminPageTitle title="Patient Details" icon={UserRoundCog} />
        </div>
      </AdminHeaderContainer>

      {/* Tabs */}
      <div className="flex border-b border-gray-300">
        {tabs.map((tab) => (
          <NavLink
            key={tab.path}
            to={`/admin/patients/${patientId}/${tab.path}`}
            className={({ isActive }) =>
              `px-6 py-3 text-sm font-medium transition-colors duration-200 ${
                isActive
                  ? "border-b-2 border-blue-600 text-blue-600"
                  : "text-gray-600 hover:text-blue-600"
              }`
            }
          >
            {tab.name}
          </NavLink>
        ))}
      </div>

      {/* Active tab content */}
      <div className="px-4 py-4">
        <Outlet />
      </div>
    </div>
  );
}
