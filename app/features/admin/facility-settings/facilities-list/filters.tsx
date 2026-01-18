import { useState, useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { Popover, PopoverTrigger, PopoverContent } from "@/ui/components/popover";
import { Checkbox } from "@/ui/components/checkbox";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { Filter } from "lucide-react";
import { useFacilityListStore } from "./store";

export function UnifiedFacilityFilterPopover() {
  const store = useFacilityListStore();

  const [open, setOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<boolean | null>(null);
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setSelectedStatus(store.statusFilter);
      setSelectedType(store.typeFilter);
      setSelectedCity(store.cityFilter);
    }
  }, [open, store]);

  const apply = () => {
    store.updateFiltersWithoutLoad({
      statusFilter: selectedStatus,
      typeFilter: selectedType,
      cityFilter: selectedCity,
    });

    store.applyFilters();
    setOpen(false);
  };

  const clearAll = () => {
    setSelectedStatus(null);
    setSelectedType(null);
    setSelectedCity(null);

    store.updateFiltersWithoutLoad({
      statusFilter: null,
      typeFilter: null,
      cityFilter: null,
    });

    store.applyFilters();
    setOpen(false);
  };

  const types = ["Hospital", "Clinic"];

  return (
    <div className="flex items-center gap-3">
      {/* 🔍 Search OUTSIDE popover */}
      <Observer>
        {() => (
          <Input
            className="w-64"
            placeholder="Search by facility name or city"
            value={store.searchQuery}
            onChange={(e) => {
              store.updateFiltersWithoutLoad({ searchQuery: e.target.value });
              store.applyFilters();
            }}
          />
        )}
      </Observer>

      {/* 🎛 Filters Popover */}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" className="flex items-center gap-2">
            <Filter size={16} />
            <Observer>
              {() => {
                const labels: string[] = [];
                if (store.statusFilter !== null) labels.push("status");
                if (store.typeFilter) labels.push("type");
                if (store.cityFilter) labels.push("city");
                return <span>{labels.length ? labels.join(" · ") : "Filters"}</span>;
              }}
            </Observer>
          </Button>
        </PopoverTrigger>

        <PopoverContent className="w-80 p-0">
          <div className="max-h-96 overflow-y-auto p-4 space-y-5">
            <div>
              <h3 className="text-sm font-semibold mb-2">Status</h3>
              <div className="space-y-2">
                <label className="flex items-center gap-2">
                  <Checkbox
                    checked={selectedStatus === true}
                    onCheckedChange={() =>
                      setSelectedStatus(selectedStatus === true ? null : true)
                    }
                  />
                  <span className="text-sm">Active</span>
                </label>

                <label className="flex items-center gap-2">
                  <Checkbox
                    checked={selectedStatus === false}
                    onCheckedChange={() =>
                      setSelectedStatus(selectedStatus === false ? null : false)
                    }
                  />
                  <span className="text-sm">Inactive</span>
                </label>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold mb-2">Type</h3>
              <div className="space-y-2">
                {types.map((t) => (
                  <label key={t} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="facility-type"
                      checked={selectedType === t}
                      onChange={() =>
                        setSelectedType(selectedType === t ? null : t)
                      }
                    />
                    <span className="text-sm">{t}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-between border-t p-3 bg-white sticky bottom-0">
            <Button variant="ghost" size="sm" onClick={clearAll}>
              Clear All
            </Button>
            <Button size="sm" onClick={apply}>
              Apply
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
