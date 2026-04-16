import { reaction, runInAction } from "mobx";
import { FieldState } from "./field-state";

/**
 * Utility to automatically sort MultiSelect field values whenever they change.
 * This is useful for list fields like "Days of Pain" or "Micturition Status" 
 * where a consistent, sorted display is preferred regardless of selection order.
 * 
 * @param field The FieldState holding the array of selected strings.
 * @param sortFn Optional custom sort logic. Defaults to natural numeric-aware sorting.
 * @returns A disposer function to clean up the reaction.
 */
export function setupMultiSelectSorting(
  field: FieldState<string[]>,
  sortFn?: (a: string, b: string) => number
) {
  const defaultSort = (a: string, b: string) => {
    // Extract numbers for numeric-aware sorting (e.g., "Day 1" vs "Day 10")
    const numA = parseInt(a.replace(/\D/g, "") || "0");
    const numB = parseInt(b.replace(/\D/g, "") || "0");
    
    if (numA !== numB) return numA - numB;
    return a.localeCompare(b);
  };

  return reaction(
    () => field.value,
    (values) => {
      if (!values || values.length <= 1) return;

      const sorted = [...values].sort(sortFn || defaultSort);

      // Only update if the order has changed to prevent infinite reaction loops
      if (JSON.stringify(sorted) !== JSON.stringify(values)) {
        runInAction(() => {
          field.set(sorted);
        });
      }
    }
  );
}
