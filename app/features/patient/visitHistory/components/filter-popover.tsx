import React, { useState, useEffect } from "react";
import { Filter } from "lucide-react";
import { PatientConsultationStore } from "../store";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { Popover, PopoverTrigger, PopoverContent } from "@/ui/components/popover";

export function FilterPopover({ store, t }: { store: PatientConsultationStore, t: any }) {
    const [open, setOpen] = useState(false);
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");

    useEffect(() => {
        if (open) {
            setFromDate(store.fromDate || "");
            setToDate(store.toDate || "");
        }
    }, [open]);

    const apply = () => {
        store.setDateFilters(fromDate, toDate);
        setOpen(false);
    };

    const clear = () => {
        setFromDate("");
        setToDate("");
        store.setDateFilters("", "");
        setOpen(false);
    };

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button variant="outline" className="flex items-center gap-2 text-sm">
                    <Filter size={16} /> {t("filters")}
                </Button>
            </PopoverTrigger>

            <PopoverContent className="w-[calc(100vw-2rem)] sm:w-80 p-4 space-y-6">
                <div>
                    <h3 className="text-sm font-semibold mb-2">{t("dateRange")}</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Input
                            type="date"
                            value={fromDate}
                            onChange={(e) => setFromDate(e.target.value)}
                            className="text-sm"
                        />
                        <Input
                            type="date"
                            value={toDate}
                            onChange={(e) => setToDate(e.target.value)}
                            className="text-sm"
                        />
                    </div>
                </div>

                <div className="flex justify-between border-t pt-3">
                    <Button variant="ghost" size="sm" onClick={clear}>{t("clear")}</Button>
                    <Button size="sm" onClick={apply}>{t("apply")}</Button>
                </div>
            </PopoverContent>
        </Popover>
    );
}
