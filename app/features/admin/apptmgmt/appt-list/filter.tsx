import { FilterDrawer } from "@/features/common/advance-filter/drawer";
import { Observer } from "mobx-react-lite";
import { useApptListStore } from "./store";

export function ApptAdvancedFilterDrawer() {
    const store = useApptListStore();

    const handleReset = () => {
        store.clearAllFilters();
    };

    return (
        <Observer>
            {() => (
                <FilterDrawer
                    isOpen={store.advancedFilterDrawerOpen}
                    onClose={() => store.setAdvancedFilterDrawerOpen(false)}
                    title="Advanced Filters"
                    showFooter={true}
                    onReset={handleReset}
                    resetLabel="Reset All"
                    onApply={() => store.setAdvancedFilterDrawerOpen(false)}
                    applyLabel="Done"
                >

                </FilterDrawer>
            )}
        </Observer>
    );
}
