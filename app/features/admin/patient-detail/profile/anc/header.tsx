import { useState } from "react";
import { Observer } from "mobx-react-lite";
import { useVisitListStore } from "./context";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { SearchInput } from "@/ui/components/search-input";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { Calendar, Filter, Printer, X } from "lucide-react";
import { Checkbox } from "@/ui/components/checkbox";

// Reusable filter button component
function FilterButton({ count, onClick, className = "" }: { count: number; onClick: () => void; className?: string }) {
  const store = useVisitListStore();
  
  return (
    <Button
      variant="outline"
      size="sm"
      className={`flex items-center gap-2 border-gray-300 text-gray-700 hover:bg-gray-100 ${className}`}
      onClick={onClick}
    >
      <Filter className="h-4 w-4 flex-shrink-0" />
      <span className="hidden sm:inline">
        {count > 1
          ? "Filters"
          : store.filterVisitType
          ? "Visit Type"
          : store.filterSeenBy
          ? "Seen By"
          : store.filterDateFrom || store.filterDateTo
          ? "Date Range"
          : "Filters"}
      </span>
      <span className="sm:hidden">Filters</span>
      {count > 0 && (
        <span className="px-2 py-0.5 text-xs rounded-full bg-purple-600 text-white font-medium flex-shrink-0">
          {count}
        </span>
      )}
    </Button>
  );
}

// Reusable print button component
function PrintButton({ className = "" }: { className?: string }) {
  const store = useVisitListStore();
  
  return (
    <Observer>
      {() =>
        store.selectedItems.size > 0 ? (
          <Button
            variant="outline"
            onClick={() => store.openPrintView()}
            className={className}
          >
            <Printer className="h-4 w-4 mr-2" />
            Print Selected ({store.selectedItems.size})
          </Button>
        ) : null
      }
    </Observer>
  );
}

// Reusable add visit button component
function AddVisitButton({ text, className = "" }: { text: string; className?: string }) {
  const store = useVisitListStore();
  
  return (
    <Observer>
      {() =>
        store.isWomanActive ? (
          <CreateButton
            onClick={() => store.openAncAdd()}
            text={text}
            disabled={store.selectedItems.size > 0}
            className={className}
          
          />
        ) : null
      }
    </Observer>
  );
}

export function Header() {
  const store = useVisitListStore();
  const [showFilters, setShowFilters] = useState(false);

  const getActiveFiltersCount = () => {
    let count = 0;
    if (store.filterVisitType) count++;
    if (store.filterDateFrom || store.filterDateTo) count++;
    if (store.filterSeenBy) count++;
    return count;
  };

  return (
    <>
      <div className="space-y-4">
        <AdminHeaderContainer>
          <AdminPageTitle title="ANC Visit History" icon={Calendar} />

          {/* ================= DESKTOP VIEW ================= */}
          <div className="hidden sm:flex items-center gap-3">
            <SearchInput
              className="flex-1 min-w-80"
              placeholder="Search by Doctor or Visit date"
              onTextChanged={(text: string) => store.changeSearchQuery(text)}
            />

            <Observer>
              {() => (
                <FilterButton 
                  count={getActiveFiltersCount()} 
                  onClick={() => setShowFilters((p) => !p)} 
                />
              )}
            </Observer>

            <PrintButton className="hidden sm:flex" />
            <AddVisitButton text="Add Visit" />
          </div>

          {/* ================= MOBILE VIEW ================= */}
          <div className="flex sm:hidden flex-col gap-3 w-full mt-3">
            <SearchInput
              className="w-full"
              placeholder="Search by Doctor or Visit date"
              onTextChanged={(text: string) => store.changeSearchQuery(text)}
            />

            <div className="flex items-center gap-2 w-full">
              <Observer>
                {() => (
                  <FilterButton 
                    count={getActiveFiltersCount()} 
                    onClick={() => setShowFilters((p) => !p)}
                    className="flex-shrink-0"
                  />
                )}
              </Observer>

              <AddVisitButton text="Add" className="flex-shrink-0" />
            </div>

            <PrintButton className="flex sm:hidden w-full justify-center gap-2 border-gray-300 text-gray-700 hover:bg-gray-100" />
          </div>
        </AdminHeaderContainer>
      </div>

      {/* ================= FILTER PANEL ================= */}
      {showFilters && (
        <>
          <div onClick={() => setShowFilters(false)} />

          <div
            className="
              fixed z-[101] border border-gray-200 shadow-2xl bg-white overflow-hidden
              sm:top-49 sm:right-8 sm:w-96 sm:rounded-2xl sm:animate-in sm:fade-in sm:slide-in-from-top-4
              max-sm:left-0 max-sm:right-0 max-sm:bottom-0 max-sm:w-full max-sm:rounded-t-2xl
              max-sm:max-h-[85vh] max-sm:overflow-y-auto max-sm:animate-in max-sm:fade-in max-sm:slide-in-from-bottom-4
            "
          >
            <div className="flex justify-end p-3 border-b border-gray-200">
              <Button
                type="button"
                onClick={() => setShowFilters(false)}
                variant="ghost"
                size="icon"
                className="size-5 text-gray-600 hover:text-gray-900"
              >
                <X className="size-full" />
              </Button>
            </div>

            <div className="p-6 space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto">
              {/* ===== VISIT TYPE ===== */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">
                  Visit Type
                </h3>
                <Observer>
                  {() => (
                    <div className="space-y-3">
                      {["first_trimester", "second_trimester", "third_trimester", "follow_up"].map(
                        (t) => (
                          <label key={t} className="flex items-center gap-3 cursor-pointer group">
                            <Checkbox
                              checked={store.filterVisitType === t}
                              onCheckedChange={(checked) =>
                                store.setFilterVisitType(checked ? t : "")
                              }
                              className="w-5 h-5 data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600"
                            />
                            <span className="text-gray-700 text-base group-hover:text-gray-900 capitalize">
                              {t.replace("_", " ")}
                            </span>
                          </label>
                        )
                      )}
                    </div>
                  )}
                </Observer>
              </div>

              <div className="border-t border-gray-200" />

              {/* ===== DATE RANGE ===== */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Date Range</h3>
                <div className="grid grid-cols-2 gap-3">
                  <Observer>
                    {(() => (
                      <>
                        <div>
                          <label className="text-xs font-medium text-gray-500 mb-1.5 block">
                            Date From
                          </label>
                          <Input
                            type="date"
                            className="text-sm h-10"
                            value={store.filterDateFrom || ""}
                            onChange={(e) =>
                              store.setFilterDateRange(e.target.value, store.filterDateTo)
                            }
                          />
                        </div>
                        <div>
                          <label className="text-xs font-medium text-gray-500 mb-1.5 block">
                            Date To
                          </label>
                          <Input
                            type="date"
                            className="text-sm h-10"
                            value={store.filterDateTo || ""}
                            onChange={(e) =>
                              store.setFilterDateRange(store.filterDateFrom, e.target.value)
                            }
                          />
                        </div>
                      </>
                    ))}
                  </Observer>
                </div>
              </div>

              <div className="border-t border-gray-200" />

              {/* ===== SEEN BY ===== */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Seen By</h3>
                <Observer>
                  {() => (
                    <div className="space-y-3">
                      {[
                        ["dr_sarah_johnson", "Dr. Sarah Johnson"],
                        ["dr_michael_chen", "Dr. Michael Chen"]
                      ].map(([id, label]) => (
                        <label key={id} className="flex items-center gap-3 cursor-pointer group">
                          <Checkbox
                            checked={store.filterSeenBy === id}
                            onCheckedChange={(checked) =>
                              store.setFilterSeenBy(checked ? id : "")
                            }
                            className="w-5 h-5 data-[state=checked]:bg-purple-600 data-[state=checked]:border-purple-600"
                          />
                          <span className="text-gray-700 text-base group-hover:text-gray-900">
                            {label}
                          </span>
                        </label>
                      ))}
                    </div>
                  )}
                </Observer>
              </div>
            </div>

            <div className="flex items-center justify-between px-6 py-4 bg-gray-50 border-t border-gray-200">
              <Button
                variant="ghost"
                className="text-gray-600 hover:text-gray-800 font-medium"
                onClick={() => store.clearFilters()}
              >
                Clear All
              </Button>
              <Button
                size="lg"
                className="bg-purple-600 text-white px-8 hover:bg-purple-700 rounded-full font-semibold"
                onClick={() => {
                  setShowFilters(false);
                  store.applyFilters?.();
                }}
              >
                Apply
              </Button>
            </div>
          </div>
        </>
      )}
    </>
  );
}