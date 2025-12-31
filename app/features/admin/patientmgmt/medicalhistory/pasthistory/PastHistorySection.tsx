import React, { useState } from "react";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { cn } from "@/ui/utils/cn";
import { Clock } from "lucide-react";

type TabType = "add" | "list";

interface Disease {
  id: number;
  name: string;
  status: boolean;
  since: string;
  notes: string;
}

export function PastHistorySection() {
  const [activeTab, setActiveTab] = useState<TabType>("add");
  const [hasPastHistory, setHasPastHistory] = useState<boolean | null>(null);
  const [diseases, setDiseases] = useState<Disease[]>([
    { id: 1, name: "Diabetes", status: false, since: "", notes: "" },
    { id: 2, name: "Hypertension", status: false, since: "", notes: "" },
    { id: 3, name: "Thyroid Dysfunction", status: false, since: "", notes: "" },
    { id: 4, name: "Migraine", status: false, since: "", notes: "" },
    { id: 5, name: "Cardiac", status: false, since: "", notes: "" },
    { id: 6, name: "Epilepsy", status: false, since: "", notes: "" },
    { id: 7, name: "Asthma", status: false, since: "", notes: "" },
    { id: 8, name: "TB", status: false, since: "", notes: "" },
    { id: 9, name: "Blood Transfusion", status: false, since: "", notes: "" },
    { id: 10, name: "Surgery", status: false, since: "", notes: "" },
    { id: 11, name: "Thromboembolism", status: false, since: "", notes: "" },
  ]);

  const handleDiseaseUpdate = (id: number, field: string, value: any) => {
    setDiseases(diseases.map(disease => 
      disease.id === id ? { ...disease, [field]: value } : disease
    ));
  };

  const handleSave = () => {
    console.log("Saving past history:", { hasPastHistory, diseases });
  };

  return (
    <div className="p-6">
      {/* MAIN WHITE CONTAINER */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        
        {/* Simulation Mode Banner */}
        <div className="bg-purple-50 border-b border-purple-200 px-4 py-3 flex items-center gap-3">
          <div className="w-6 h-6 rounded bg-purple-600 flex items-center justify-center flex-shrink-0">
            <span className="text-white text-xs font-bold">S</span>
          </div>
          <span className="text-purple-700 font-medium text-sm">SIMULATION MODE</span>
          <span className="text-gray-400 text-sm">|</span>
          <span className="text-gray-600 text-sm border border-gray-300 px-3 py-1 rounded bg-white">
            First Visit (No Previous Data)
          </span>
          <div className="ml-auto flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              className="bg-purple-600 text-white border-purple-600 hover:bg-purple-700"
            >
              First Visit
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              className="text-gray-600 border-gray-300 hover:bg-gray-100"
            >
              Subsequent Visit
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 px-6 bg-white">
          <button
            onClick={() => setActiveTab("add")}
            className={cn(
              "px-4 py-3 text-sm font-medium border-b-2 transition-colors",
              activeTab === "add"
                ? "border-teal-500 text-teal-600"
                : "border-transparent text-gray-600 hover:text-gray-900"
            )}
          >
            ADD
          </button>
          <button
            onClick={() => setActiveTab("list")}
            className={cn(
              "px-4 py-3 text-sm font-medium border-b-2 transition-colors",
              activeTab === "list"
                ? "border-teal-500 text-teal-600"
                : "border-transparent text-gray-600 hover:text-gray-900"
            )}
          >
            LIST
          </button>
        </div>

        {/* Past History Toggle */}
        <div className="flex items-center gap-4 py-4 px-6 border-b border-gray-100">
          <span className="text-sm font-medium text-gray-700">Past History?</span>
          <div className="flex gap-2">
            <Button
              onClick={() => setHasPastHistory(true)}
              size="sm"
              className={cn(
                "min-w-[60px] font-medium",
                hasPastHistory === true 
                  ? "bg-green-600 hover:bg-green-700 text-white" 
                  : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
              )}
            >
              Yes
            </Button>
            <Button
              onClick={() => setHasPastHistory(false)}
              size="sm"
              className={cn(
                "min-w-[60px] font-medium",
                hasPastHistory === false 
                  ? "bg-gray-900 hover:bg-gray-800 text-white" 
                  : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
              )}
            >
              No
            </Button>
          </div>
        </div>

        {/* Content Area */}
        <div className="p-6">
          {/* Disease Table */}
          {hasPastHistory === true && activeTab === "add" && (
            <div className="border border-gray-200 rounded-md overflow-hidden">
              {/* Table Header */}
              <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gray-50">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-yellow-100 flex items-center justify-center">
                    <Clock className="w-5 h-5 text-yellow-600" />
                  </div>
                  <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider">
                    Past History
                  </h3>
                </div>
                <Button
                  onClick={handleSave}
                  className="bg-teal-600 hover:bg-teal-700 text-white font-medium uppercase tracking-wide"
                  size="sm"
                >
                  SAVE
                </Button>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 bg-white">
                      <th className="text-left px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Disease
                      </th>
                      <th className="text-left px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider w-36">
                        Status
                      </th>
                      <th className="text-left px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider w-48">
                        Since
                      </th>
                      <th className="text-left px-6 py-3 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                        Notes
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 bg-white">
                    {diseases.map((disease) => (
                      <tr key={disease.id} className="hover:bg-gray-50/50 transition-colors">
                        {/* Disease Name */}
                        <td className="px-6 py-4">
                          <span className="text-sm font-medium text-gray-900">{disease.name}</span>
                        </td>

                        {/* Status Toggle */}
                        <td className="px-6 py-4">
                          <Button
                            onClick={() => handleDiseaseUpdate(disease.id, "status", !disease.status)}
                            variant="outline"
                            size="sm"
                            className={cn(
                              "min-w-[70px] text-sm font-medium",
                              !disease.status 
                                ? "bg-gray-100 text-gray-700 border-gray-300 hover:bg-gray-200" 
                                : "bg-white text-gray-900 border-gray-300 hover:bg-gray-50"
                            )}
                          >
                            {disease.status ? "Yes" : "No"}
                          </Button>
                        </td>

                        {/* Since Date */}
                        <td className="px-6 py-4">
                          <Input
                            type="text"
                            placeholder="e.g. 2020"
                            value={disease.since}
                            onChange={(e) => handleDiseaseUpdate(disease.id, "since", e.target.value)}
                            className="text-sm h-9 border-gray-300 text-gray-500 placeholder:text-gray-400"
                            disabled={!disease.status}
                          />
                        </td>

                        {/* Notes */}
                        <td className="px-6 py-4">
                          <Input
                            type="text"
                            placeholder="Notes..."
                            value={disease.notes}
                            onChange={(e) => handleDiseaseUpdate(disease.id, "notes", e.target.value)}
                            className="text-sm h-9 border-gray-300 text-gray-500 placeholder:text-gray-400"
                            disabled={!disease.status}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* No History Message */}
          {hasPastHistory === false && (
            <div className="text-center py-12">
              <p className="text-gray-600">No past history recorded</p>
            </div>
          )}

          {/* List View Empty State */}
          {activeTab === "list" && (
            <div className="text-center py-12">
              <p className="text-gray-600">No past history records yet. Add a new record to get started.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}