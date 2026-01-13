import { useState, useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { Popover, PopoverTrigger, PopoverContent } from "@/ui/components/popover";
import { Checkbox } from "@/ui/components/checkbox";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { Filter } from "lucide-react";
import { useDoctorFeeListStore } from "./context";
import { ConsultationMode, DoctorFeeStatus, DoctorFeeType } from "@/domain/doctor-fee-management/models/model";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/components/select";

export function DoctorFeeFilterPopover() {
    const store = useDoctorFeeListStore();
    const [open, setOpen] = useState(false);

    // Local state for filters
    const [branch, setBranch] = useState<string | null>(null);
    const [doctor, setDoctor] = useState<string | null>(null);
    const [mode, setMode] = useState<ConsultationMode | null>(null);
    const [type, setType] = useState<string | null>(null);
    const [status, setStatus] = useState<DoctorFeeStatus | null>(null);

    useEffect(() => {
        if (open) {
            setBranch(store.filterBranch);
            setDoctor(store.filterDoctor);
            setMode(store.filterMode);
            setType(store.filterType);
            setStatus(store.filterStatus);
        }
    }, [open, store]);

    const apply = () => {
        store.updateFilters({
            branch,
            doctor,
            mode,
            type,
            status,
        });
        setOpen(false);
    };

    const clearAll = () => {
        setBranch(null);
        setDoctor(null);
        setMode(null);
        setType(null);
        setStatus(null);
        store.clearFilters();
        setOpen(false);
    };

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button variant="outline" className="flex items-center gap-2">
                    <Filter size={16} />
                    <Observer>
                        {() => {
                            const activeFilters: string[] = [];
                            if (store.filterBranch) activeFilters.push("Branch");
                            if (store.filterDoctor) activeFilters.push("Doctor");
                            if (store.filterMode) activeFilters.push("Mode");
                            if (store.filterType) activeFilters.push("Type");
                            if (store.filterStatus) activeFilters.push("Status");

                            return (
                                <span>
                                    {activeFilters.length > 0
                                        ? `Filters (${activeFilters.length})`
                                        : "Filters"}
                                </span>
                            );
                        }}
                    </Observer>
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-4 space-y-4">
                <div className="space-y-2">
                    <h4 className="font-medium text-sm">Branch</h4>
                    <Input
                        placeholder="Search branch..."
                        value={branch ?? ""}
                        onChange={(e) => setBranch(e.target.value || null)}
                    />
                </div>

                <div className="space-y-2">
                    <h4 className="font-medium text-sm">Doctor</h4>
                    <Input
                        placeholder="Search doctor..."
                        value={doctor ?? ""}
                        onChange={(e) => setDoctor(e.target.value || null)}
                    />
                </div>

                <div className="space-y-2">
                    <h4 className="font-medium text-sm">Consultation Mode</h4>
                    <Select
                        value={mode ?? "ALL"}
                        onValueChange={(v) => setMode(v === "ALL" ? null : v as ConsultationMode)}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Select mode" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">All Modes</SelectItem>
                            <SelectItem value={ConsultationMode.Online}>{ConsultationMode.Online}</SelectItem>
                            <SelectItem value={ConsultationMode.Offline}>{ConsultationMode.Offline}</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-2">
                    <h4 className="font-medium text-sm">Type</h4>
                    <Select
                        value={type ?? "ALL"}
                        onValueChange={(v) => setType(v === "ALL" ? null : v)}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">All Types</SelectItem>
                            <SelectItem value={DoctorFeeType.FirstTime}>{DoctorFeeType.FirstTime}</SelectItem>
                            <SelectItem value={DoctorFeeType.FollowUp}>{DoctorFeeType.FollowUp}</SelectItem>
                            <SelectItem value={DoctorFeeType.ReportsReview}>{DoctorFeeType.ReportsReview}</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-2">
                    <h4 className="font-medium text-sm">Status</h4>
                    <div className="flex gap-4">
                        <label className="flex items-center gap-2">
                            <Checkbox
                                checked={status === DoctorFeeStatus.Active}
                                onCheckedChange={(checked) => setStatus(checked ? DoctorFeeStatus.Active : null)}
                            />
                            <span className="text-sm">Active</span>
                        </label>
                        <label className="flex items-center gap-2">
                            <Checkbox
                                checked={status === DoctorFeeStatus.Inactive}
                                onCheckedChange={(checked) => setStatus(checked ? DoctorFeeStatus.Inactive : null)}
                            />
                            <span className="text-sm">Inactive</span>
                        </label>
                    </div>
                </div>

                <div className="flex justify-between border-t pt-4">
                    <Button variant="ghost" size="sm" onClick={clearAll}>
                        Clear All
                    </Button>
                    <Button size="sm" onClick={apply}>
                        Apply
                    </Button>
                </div>
            </PopoverContent>
        </Popover>
    );
}
