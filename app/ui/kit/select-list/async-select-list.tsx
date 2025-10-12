import { AppError } from "@/core/error/app-error";
import { SelectList, SelectListErrorView } from "@/ui/components/select-list";
import type { ReactNode } from "react";
import { useState } from "react";

export interface AsyncSelectListProps<T> {
    loadOptions: () => Promise<T[]>;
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

export function AsyncSelectList<T>({
    loadOptions,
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
}: AsyncSelectListProps<T>) {
    const [items, setItems] = useState<T[]>([]);
    const selectedKeys = multiple
        ? new Set((selectedItems || []).map(keyExtractor))
        : new Set(selectedItem ? [keyExtractor(selectedItem)] : []);
    return (
        <SelectList<T>
            dataSource={{
                type: "async",
                loadOptions: async () => {
                    const loaded = await loadOptions();
                    setItems(loaded);
                    return loaded;
                },
                errorRenderer: (error, retry) => {
                    const appError = AppError.fromAny(error);
                    return (
                        <SelectListErrorView
                            message={appError.message}
                            description={appError.description}
                            retryOptions={{
                                callback: retry
                            }}
                        />
                    );
                }
            }}
            selectedOptionKeys={selectedKeys}
            onOptionsConfirmed={(keys) => {
                if (multiple) {
                    const selectedItemsArray = items.filter(i => keys.has(keyExtractor(i)));
                    onItemsSelected?.(selectedItemsArray);
                } else {
                    const key = Array.from(keys)[0];
                    const item = key !== undefined ? items.find(i => keyExtractor(i) === key) || null : null;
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