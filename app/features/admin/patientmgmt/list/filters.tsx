import { useState, useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { usePatientListStore } from "./store";
import { canCreatePatient } from "@/features/shared/permission/patientmgmt";
import { adminNewPatientRoute } from "@/features/shared/routes/admin-routes";

import { SearchInput } from "@/ui/components/search-input";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { AdminActionsGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";

import { Popover, PopoverTrigger, PopoverContent } from "@/ui/components/popover";
import { Checkbox } from "@/ui/components/checkbox";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { commonNamespace, patientManagementNamespace } from '@/i18n/namespaces';

import { Filter } from "lucide-react";
import { useNavigate } from "react-router";

// Status options
const statusOptions = [
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
];

// Risk options
const riskOptions = [
  { label: "Risk: Yes", value: "Y" },
  { label: "Risk: No", value: "N" },
];

export function PatientListFilters() {
  const store = usePatientListStore();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);

  // Local UI state
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [ageFrom, setAgeFrom] = useState<string>("");
  const [ageTo, setAgeTo] = useState<string>("");
  const [riskSelected, setRiskSelected] = useState<string[]>([]);
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");

  // Sync UI state when popover opens
  useEffect(() => {
    if (open) {
      // STATUS - multiple selections
      setSelectedStatuses(
        store.statusFilters.map(status => (status ? "active" : "inactive"))
      );

      // AGE RANGE
      setAgeFrom(store.ageFrom?.toString() ?? "");
      setAgeTo(store.ageTo?.toString() ?? "");

      // RISK - multiple selections
      setRiskSelected(
        store.riskFilters.map(risk => (risk ? "Y" : "N"))
      );

      // DATE RANGE
      setDateFrom(
        store.dateFrom
          ? store.dateFrom.toISOString().split("T")[0]
          : ""
      );
      setDateTo(
        store.dateTo
          ? store.dateTo.toISOString().split("T")[0]
          : ""
      );
    }
  }, [open, store.statusFilters, store.ageFrom, store.ageTo, store.riskFilters, store.dateFrom, store.dateTo]);

  const toggleStatus = (value: string) => {
    setSelectedStatuses(prev =>
      prev.includes(value)
        ? prev.filter(v => v !== value)
        : [...prev, value]
    );
  };

  const toggleRisk = (value: string) => {
    setRiskSelected(prev =>
      prev.includes(value)
        ? prev.filter(v => v !== value)
        : [...prev, value]
    );
  };

  const applyFilter = () => {
    // Apply STATUS - convert selected status strings to booleans
    const statusBooleans = selectedStatuses.map(s => s === "active");
    store.changeStatusFilters(statusBooleans);

    // Apply AGE
    const fromNum = ageFrom ? Number(ageFrom) : null;
    const toNum = ageTo ? Number(ageTo) : null;
    store.changeAgeFrom(fromNum);
    store.changeAgeTo(toNum);

    // Apply RISK - convert selected risk strings to booleans
    const riskBooleans = riskSelected.map(r => r === "Y");
    store.changeRiskFilters(riskBooleans);

    // Apply DATE RANGE
    store.changeDateFrom(dateFrom ? new Date(dateFrom) : null);
    store.changeDateTo(dateTo ? new Date(dateTo) : null);

    setOpen(false);
  };

  const clearAll = () => {
    setSelectedStatuses([]);
    setAgeFrom("");
    setAgeTo("");
    setRiskSelected([]);
    setDateFrom("");
    setDateTo("");

    store.clearAllFilters();

    setOpen(false);
  };

  // Button label preview
  const getFilterTitle = () => {
    const parts: string[] = [];

    // Display status filters (only if not empty)
    if (store.statusFilters.length > 0) {
      const statuses = store.statusFilters.map(s => s ? "Active" : "Inactive");
      parts.push(statuses.join(" + "));
    }

    // Display age range
    if (store.ageFrom !== null || store.ageTo !== null)
      parts.push(`Age ${store.ageFrom ?? ''}-${store.ageTo ?? ''}`);

    // Display risk filters (only if not empty)
    if (store.riskFilters.length > 0) {
      const risks = store.riskFilters.map(r => r ? "Yes" : "No");
      parts.push(`Risk: ${risks.join(" + ")}`);
    }

    // Display date range
    if (store.dateFrom !== null || store.dateTo !== null)
      parts.push("Date");

    return parts.length ? parts.join(", ") : "Filter";
  };

  return (
    <AdminActionsGroup className="flex-1 justify-end gap-3">

      {/* SEARCH */}
      <SearchInput
  className="w-full max-w-lg"
  placeholder={store.t('patients_list_page_search_placeholder', { ns: patientManagementNamespace })}
  onTextChanged={(text) => store.changeSearchQuery(text)}
/>


      {/* FILTER POPOVER */}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" className="flex items-center gap-2">
            <Filter size={16} />
            <Observer>{() => <span>{getFilterTitle()}</span>}</Observer>
          </Button>
        </PopoverTrigger>

        <PopoverContent className="w-80 p-4 space-y-4">

          {/* STATUS */}
          <div>
            <h4 className="text-sm font-medium mb-2">Status</h4>
            <div className="space-y-2">
              {statusOptions.map(s => (
                <label key={s.value} className="flex items-center gap-2">
                  <Checkbox
                    checked={selectedStatuses.includes(s.value)}
                    onCheckedChange={() => toggleStatus(s.value)}
                  />
                  <span className="text-sm">{s.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* DATE RANGE */}
          <div>
            <h4 className="text-sm font-medium mb-2">Date Range (Created)</h4>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                  placeholder="From"
                />
              </div>
              <div>
                <Input
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                  placeholder="To"
                />
              </div>
            </div>
          </div>

          {/* AGE RANGE */}
          <div>
            <h4 className="text-sm font-medium mb-2">Age Range</h4>
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="From"
                className="border rounded px-2 py-1 w-full"
                value={ageFrom}
                onChange={e => setAgeFrom(e.target.value)}
              />
              <input
                type="number"
                placeholder="To"
                className="border rounded px-2 py-1 w-full"
                value={ageTo}
                onChange={e => setAgeTo(e.target.value)}
              />
            </div>
          </div>

          {/* RISK */}
          <div>
            <h4 className="text-sm font-medium mb-2">Risk</h4>
            <div className="space-y-2">
              {riskOptions.map(r => (
                <label key={r.value} className="flex items-center gap-2">
                  <Checkbox
                    checked={riskSelected.includes(r.value)}
                    onCheckedChange={() => toggleRisk(r.value)}
                  />
                  <span className="text-sm">{r.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* FOOTER */}
          <div className="flex justify-between border-t pt-3">
            <Button variant="ghost" size="sm" onClick={clearAll}>Clear All</Button>
            <Button size="sm" onClick={applyFilter}>Apply</Button>
          </div>

        </PopoverContent>
      </Popover>

      {/* CREATE PATIENT */}
      {canCreatePatient(store.sessionStore.adminUser) && (
        <CreateButton
  onClick={() => navigate(adminNewPatientRoute)}
  text={store.t('patients_list_btn_create', { ns: patientManagementNamespace })}
/>

      )}
    </AdminActionsGroup>
  );
}