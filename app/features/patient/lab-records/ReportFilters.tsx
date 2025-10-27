import React from "react";
import { observer } from "mobx-react-lite";
import { usePatientLabRecordsStore } from "./context";
import { Input } from "@/ui/components/input";
import { Button } from "@/ui/components/button";
import { Label } from "@/ui/components/label";

export const LabRecordsFilters = observer(() => {
  const store = usePatientLabRecordsStore();

  return (
    <div className="flex flex-wrap gap-4 p-4 bg-gray-50 rounded-lg mb-4">
      <div>
        <Label>Test Name</Label>
        <Input
          value={store.testNameFilter}
          onChange={(e) => (store.testNameFilter = e.target.value)}
          placeholder="Search by Test Name"
        />
      </div>
      <div>
        <Label>Conducted By</Label>
        <Input
          value={store.conductedByFilter}
          onChange={(e) => (store.conductedByFilter = e.target.value)}
          placeholder="Search by Technician"
        />
      </div>
      <div>
        <Label>Suggested By</Label>
        <Input
          value={store.suggestedByFilter}
          onChange={(e) => (store.suggestedByFilter = e.target.value)}
          placeholder="Search by Doctor"
        />
      </div>
      <div>
        <Label>Payment Status</Label>
        <select
          value={store.paymentFilter}
          onChange={(e) => (store.paymentFilter = e.target.value)}
          className="border rounded-md p-2 w-full"
        >
          <option value="">All</option>
          <option value="Completed">Completed</option>
          <option value="Pending">Pending</option>
        </select>
      </div>
      <div>
        <Label>From Date</Label>
        <Input
          type="date"
          value={store.fromDate ? store.fromDate.toISOString().split("T")[0] : ""}
          onChange={(e) => (store.fromDate = e.target.value ? new Date(e.target.value) : null)}
        />
      </div>
      <div>
        <Label>To Date</Label>
        <Input
          type="date"
          value={store.toDate ? store.toDate.toISOString().split("T")[0] : ""}
          onChange={(e) => (store.toDate = e.target.value ? new Date(e.target.value) : null)}
        />
      </div>
      <div className="flex items-end gap-2">
        <Button onClick={() => store.applyFilters()}>Apply</Button>
        <Button  onClick={() => store.clearFilters()}>
          Clear
        </Button>
      </div>
    </div>
  );
});
