import { SelectList } from "@/ui/components/select-list";
import type { ReactNode } from "react";

export interface SyncSelectListProps<T> {
    options: T[];
    selectedItem?: T | null;
    selectedItems?: T[];
    onItemSelected?: (item: T | null) => void;
    onItemsSelected?: (items: T[]) => void;
    keyExtractor: (item: T) => string | number;
    itemRenderer: (item: T, selectStore: any) => ReactNode;
    searchOptions?: {
        searchKey: (item: T) => string;
        placeholder?: string;
        noResultsMessage?: string;
    };
    trigger: ReactNode;
    multiple?: boolean;
    scrollAreaClassName?: string;
}

export function SyncSelectList<T>({
    options,
    selectedItem,
    selectedItems,
    onItemSelected,
    onItemsSelected,
    keyExtractor,
    itemRenderer,
    searchOptions,
    trigger,
    multiple = false,
    scrollAreaClassName,
}: SyncSelectListProps<T>) {
    const selectedKeys = multiple
        ? new Set((selectedItems || []).map(keyExtractor))
        : new Set(selectedItem ? [keyExtractor(selectedItem)] : []);
    return (
        <SelectList<T>
            dataSource={{
                type: "sync",
                options: options
            }}
            selectedOptionKeys={selectedKeys}
            onOptionsConfirmed={(keys) => {
                if (multiple) {
                    const selectedItemsArray = options.filter(i => keys.has(keyExtractor(i)));
                    onItemsSelected?.(selectedItemsArray);
                } else {
                    const key = Array.from(keys)[0];
                    const item = key !== undefined ? options.find(i => keyExtractor(i) === key) || null : null;
                    onItemSelected?.(item);
                }
            }}
            multiple={multiple}
            keyExtractor={keyExtractor}
            itemRenderer={itemRenderer}
            searchOptions={searchOptions}
            trigger={trigger}
            scrollAreaClassName={scrollAreaClassName}
        />
    );
}