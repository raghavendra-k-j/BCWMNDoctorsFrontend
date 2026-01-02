import React, { useState } from "react";
import { useParams } from "react-router-dom";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import {
  AdminPageHeaderBar,
  AdminTitleGroup
} from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { FileText, Clock, Activity, Users, User, Pill, AlertTriangle } from "lucide-react";
import { cn } from "@/ui/utils/cn";
import { PastHistorySection } from "./pasthistory/PastHistorySection";

type MedicalHistoryTab = 
  | "overview"
  | "past-history"
  | "surgical-history"
  | "family-history"
  | "personal-history"
  | "current-medications"
  | "drug-allergies";

export default function MedicalHistoryPage() {
  const { patientId } = useParams<{ patientId: string }>();
  const [activeTab, setActiveTab] = useState<MedicalHistoryTab>("past-history");

  return (
    <AdminFixedMain asChild>
      <div className="h-full flex flex-col">
        <AdminPageHeaderBar>
          <AdminTitleGroup>
            <AdminPageCrumb
              title="Medical History"
              variant="active"
              icon={FileText}
            />
          </AdminTitleGroup>
        </AdminPageHeaderBar>

        <AdminScrollableContainer className="flex-1">
          <div className="flex h-full">
            {/* Medical History Sidebar */}
            <aside className="w-64 border-r border-slate-200 bg-white flex-shrink-0">
              <nav className="p-4 space-y-1">
                <SidebarItem
                  icon={FileText}
                  label="Overview"
                  isActive={activeTab === "overview"}
                  onClick={() => setActiveTab("overview")}
                />
                <SidebarItem
                  icon={Clock}
                  label="Past History"
                  isActive={activeTab === "past-history"}
                  onClick={() => setActiveTab("past-history")}
                />
                <SidebarItem
                  icon={Activity}
                  label="Surgical History"
                  isActive={activeTab === "surgical-history"}
                  onClick={() => setActiveTab("surgical-history")}
                />
                <SidebarItem
                  icon={Users}
                  label="Family History"
                  isActive={activeTab === "family-history"}
                  onClick={() => setActiveTab("family-history")}
                />
                <SidebarItem
                  icon={User}
                  label="Personal History"
                  isActive={activeTab === "personal-history"}
                  onClick={() => setActiveTab("personal-history")}
                />
                <SidebarItem
                  icon={Pill}
                  label="Current Medications"
                  isActive={activeTab === "current-medications"}
                  onClick={() => setActiveTab("current-medications")}
                />
                <SidebarItem
                  icon={AlertTriangle}
                  label="Drug Allergies"
                  isActive={activeTab === "drug-allergies"}
                  onClick={() => setActiveTab("drug-allergies")}
                />
              </nav>
            </aside>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto bg-slate-50">
              {activeTab === "past-history" && <PastHistorySection />}
              {activeTab === "overview" && <PlaceholderSection title="Overview" />}
              {activeTab === "surgical-history" && <PlaceholderSection title="Surgical History" />}
              {activeTab === "family-history" && <PlaceholderSection title="Family History" />}
              {activeTab === "personal-history" && <PlaceholderSection title="Personal History" />}
              {activeTab === "current-medications" && <PlaceholderSection title="Current Medications" />}
              {activeTab === "drug-allergies" && <PlaceholderSection title="Drug Allergies" />}
            </div>
          </div>
        </AdminScrollableContainer>
      </div>
    </AdminFixedMain>
  );
}

interface SidebarItemProps {
  icon: React.ElementType;
  label: string;
  isActive: boolean;
  onClick: () => void;
}

function SidebarItem({ icon: Icon, label, isActive, onClick }: SidebarItemProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
        isActive
          ? "bg-blue-50 text-blue-700"
          : "text-slate-700 hover:bg-slate-50"
      )}
    >
      <Icon className="w-5 h-5" />
      <span>{label}</span>
    </button>
  );
}

function PlaceholderSection({ title }: { title: string }) {
  return (
    <div className="flex items-center justify-center h-64 text-slate-500">
      <p>{title} - Coming Soon</p>
    </div>
  );
}