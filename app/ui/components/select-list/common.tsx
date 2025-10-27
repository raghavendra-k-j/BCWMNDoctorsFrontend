import { AlertCircle, Check, Search } from "lucide-react"
import type { ReactNode } from "react"
import { cn } from "../../utils/cn"
import { Button } from "../button"

// Key type for select list items
export type SelectListItemKey = string | number

export interface BaseSearchOptions<T = any> {
    placeholder?: string
    searchFunction?: (options: T[], query: string) => T[]
    searchKey?: (option: T) => string
    noResultsMessage?: string
}

export interface SearchInputProps {
    searchQuery: string
    placeholder: string
    onSearchChange: (query: string) => void
}

export function SelectListSearchInput({ searchQuery, placeholder, onSearchChange }: SearchInputProps) {
    return (
        <div className="flex items-center border-b border-neutral-200 px-3 py-1 gap-2">
            <Search className="text-secondary" size={18} />
            <input
                type="search"
                value={searchQuery}
                onChange={e => onSearchChange(e.target.value)}
                placeholder={placeholder}
                className="pl-3 pr-2 py-1 text-sm w-full border-0 bg-transparent outline-none focus:outline-none focus:ring-0 shadow-none"
                style={{ borderRadius: 0, boxShadow: "none" }}
                autoComplete="off"
            />
        </div>
    )
}

export interface SelectListScrollAreaProps {
    className?: string
    filteredOptions: any[]
    itemRenderer: (option: any) => ReactNode
    hasSearchQuery: boolean
    noResultsMessage: string
    nullableOptionRenderer?: () => ReactNode
}

export function SelectListScrollAreaContent({
    className,
    filteredOptions,
    itemRenderer,
    hasSearchQuery,
    noResultsMessage,
    nullableOptionRenderer
}: SelectListScrollAreaProps) {
    return (
        <div
            className={cn("w-full overflow-y-auto p-1", className)}
            style={{ touchAction: 'pan-y' }}
            onTouchStart={(e) => e.stopPropagation()}
            onTouchMove={(e) => e.stopPropagation()}
            onWheel={(e) => e.stopPropagation()}
        >
            {nullableOptionRenderer && nullableOptionRenderer()}
            {filteredOptions.map((option) => itemRenderer(option))}
            {filteredOptions.length === 0 && hasSearchQuery && (
                <div className="text-center text-secondary text-sm py-4">
                    {noResultsMessage}
                </div>
            )}
        </div>
    )
}

export interface SelectListItemProps<T = any, Store = any> {
    label: ReactNode
    store: Store
    item: T
    multiple: boolean
    isSelected: boolean
    onToggle: () => void
}

export function SelectListItemBase<T = any>({
    label,
    multiple,
    isSelected,
    onToggle
}: Omit<SelectListItemProps<T>, 'store' | 'item'>) {
    return (
        <div
            className={cn(
                "cursor-pointer hover:bg-primary-50 px-2 py-1.5 rounded select-none flex items-center gap-4 text-default text-base-m",
            )}
            onClick={onToggle}
        >
            <SelectListToggleIcon
                multiple={multiple}
                selected={isSelected}
            />
            {label}
        </div>
    )
}

export function SelectListToggleIcon({ multiple, selected }: { multiple: boolean, selected: boolean }) {
    const baseClasses = "size-4 flex items-center justify-center flex-shrink-0";
    const unselectedClasses = "border border-neutral-300";

    if (multiple) {
        return (
            <div className={cn(
                baseClasses,
                "rounded-sm",
                selected ? "bg-primary border-primary" : unselectedClasses
            )}>
                {selected && <Check strokeWidth={3} className="size-3.5 text-white" />}
            </div>
        );
    } else {
        return (
            <div className={cn(
                baseClasses,
                "rounded-full",
                selected ? "ring-2 ring-primary" : unselectedClasses
            )}>
                {selected && <div className="bg-primary size-2 rounded-full" />}
            </div>
        );
    }
}

export function applySearch<T>(
    options: T[],
    searchQuery: string,
    searchOptions?: BaseSearchOptions<T>
): T[] {
    if (!searchQuery.trim()) {
        return options;
    }
    if (searchOptions?.searchFunction) {
        return searchOptions.searchFunction(options, searchQuery.trim());
    }
    if (searchOptions?.searchKey) {
        const query = searchQuery.trim().toLowerCase();
        return options.filter(option =>
            searchOptions.searchKey!(option).toLowerCase().includes(query)
        );
    }
    return options;
}

export interface SelectListErrorViewProps {
    message: string;
    description?: string;
    retryOptions?: {
        text?: string;
        callback: () => void;
    };
    customRetryButton?: ReactNode;
}

export function SelectListErrorView({
    message,
    description,
    retryOptions,
    customRetryButton
}: SelectListErrorViewProps) {
    return (
        <div className="flex flex-col items-center justify-center p-6 text-center">
            <AlertCircle className="size-10 text-destructive mb-3" />
            <h3 className="font-semibold text-sm text-default mb-1">
                {message}
            </h3>
            {description && (
                <p className="text-xs text-secondary mb-4 max-w-[250px]">
                    {description}
                </p>
            )}
            {retryOptions && (
                <>
                    {customRetryButton ?? (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={retryOptions.callback}
                        >
                            {retryOptions.text || "Retry"}
                        </Button>
                    )}
                </>
            )}
        </div>
    );
}
