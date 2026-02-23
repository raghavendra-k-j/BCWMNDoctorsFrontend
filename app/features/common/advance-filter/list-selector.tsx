import { useState, useMemo } from "react";
import { cn } from "@/ui/utils/cn";
import { FilterPagination } from "./filter-pagination";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover";
import { SearchInput } from "@/ui/components/search-input/search-input";
import { MultipleSelectListItem } from "@/ui/components/select-list/multiple-select-list";
import { Badge } from "@/ui/components/badge/badge";
import { ChevronDown, X, Loader2 } from "lucide-react";
import { ScrollArea } from "@/ui/components/scroll-area/scroll-area";

// ─── Types ──────────────────────────────────────────────────────────────────

export interface ListItem {
    id: string;
    label: string;
}

export interface ListSelectorProps {
    items: ListItem[];
    selected: string[];
    onToggle: (id: string) => void;
    placeholder?: string;
    totalCount?: number;
    currentPage?: number;
    pageSize?: number;
    onPageChange?: (page: number) => void;
    onSearchChange?: (query: string) => void;
    isLoading?: boolean;
}

// ─── ListSelector Component ────────────────────────────────────────────────

export function ListSelector({
    items,
    selected,
    onToggle,
    placeholder = "Search...",
    totalCount,
    currentPage = 0,
    pageSize = 10,
    onPageChange,
    onSearchChange,
    isLoading = false,
}: ListSelectorProps) {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState("");

    // Handle search change with optional callback
    const handleSearchChange = (query: string) => {
        setSearch(query);
        onSearchChange?.(query);
    };

    const filteredItems = useMemo(() => {
        // If onSearchChange is provided, we assume the items are already filtered by the server
        if (onSearchChange) return items;
        if (!search.trim()) return items;
        const lower = search.toLowerCase();
        return items.filter((item) =>
            item.label.toLowerCase().includes(lower) || item.id.toLowerCase().includes(lower)
        );
    }, [items, search, onSearchChange]);

    const totalPages = totalCount ? Math.ceil(totalCount / pageSize) : 0;

    const getLabel = (id: string): string => {
        return items.find((item) => item.id === id)?.label || id;
    };

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <div
                    className={cn(
                        "flex min-h-10 w-full items-center justify-between rounded-md border border-neutral-300 bg-surface px-3 py-2 text-sm",
                        "hover:border-primary transition-colors cursor-pointer",
                        open && "ring-2 ring-primary/20 border-primary"
                    )}
                >
                    <div className="flex flex-wrap gap-1.5 items-center">
                        {selected.length === 0 ? (
                            <span className="text-secondary">{placeholder}</span>
                        ) : (
                            selected.map((id) => (
                                <Badge
                                    key={id}
                                    variant="secondary"
                                    className="bg-primary/10 text-primary border-primary/20 pr-1 gap-1 h-7"
                                >
                                    {getLabel(id)}
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onToggle(id);
                                        }}
                                        className="hover:bg-primary/20 rounded-full p-0.5 transition-colors cursor-pointer"
                                    >
                                        <X className="size-3" />
                                    </button>
                                </Badge>
                            ))
                        )}
                    </div>
                    <ChevronDown className={cn("size-4 text-tertiary transition-transform ml-2 shrink-0", open && "rotate-180")} />
                </div>
            </PopoverTrigger>
            <PopoverContent
                className="p-0 min-w-[300px]"
                align="start"
                sideOffset={8}
            >
                <div className="p-2 border-b border-neutral-100">
                    <SearchInput
                        value={search}
                        onTextChanged={handleSearchChange}
                        placeholder={placeholder}
                        className="shadow-none"
                    />
                </div>

                <ScrollArea className="max-h-70">
                    <div className="p-1">
                        {isLoading ? (
                            <div className="flex items-center justify-center p-8 text-secondary">
                                <Loader2 className="size-5 mr-2" />
                                <span className="text-sm">Loading...</span>
                            </div>
                        ) : filteredItems.length === 0 ? (
                            <div className="p-8 text-center text-sm text-secondary">
                                No results found
                            </div>
                        ) : (
                            filteredItems.map((item) => (
                                <MultipleSelectListItem
                                    key={item.id}
                                    label={item.label}
                                    isSelected={selected.includes(item.id)}
                                    onToggle={() => onToggle(item.id)}
                                />
                            ))
                        )}
                    </div>
                </ScrollArea>

                {onPageChange && (totalCount || 0) > 0 && (
                    <FilterPagination
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onPageChange={onPageChange}
                        totalCount={totalCount}
                        pageSize={pageSize}
                        className="bg-surface border-t border-default"
                    />
                )}
            </PopoverContent>
        </Popover>
    );
}
