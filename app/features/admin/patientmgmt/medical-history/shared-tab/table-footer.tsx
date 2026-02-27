import type { SharedMedicalHistoryStore } from "./store";
import { SearchBar } from "./search-bar";

export interface TableFooterProps {
    store: SharedMedicalHistoryStore;
    onItemAdded?: () => void;
}

/**
 * Table footer component that contains the search bar for adding items.
 * Uses sticky positioning to remain visible at the bottom of the table.
 */
export function TableFooter({ store, onItemAdded }: TableFooterProps) {
    return (
        <tfoot className="sticky bottom-0 z-10">
            <tr>
                <td colSpan={99}>
                    <SearchBar store={store} onItemAdded={onItemAdded} />
                </td>
            </tr>
        </tfoot>
    );
}
