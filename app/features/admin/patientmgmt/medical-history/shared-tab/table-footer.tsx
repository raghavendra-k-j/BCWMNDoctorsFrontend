import type { MedicalHistoryEditable } from "../medical-history-editable";
import type { SharedMedicalHistoryStore } from "./store";
import { Plus, Search } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef, useState } from "react";

//#region Search Highlight Utility
/**
 * Highlights search matches within text by wrapping matched portions in styled spans.
 * Uses case-insensitive matching and escapes special regex characters.
 */
function highlightSearchMatch(text: string, searchQuery: string) {
    if (!searchQuery.trim()) {
        return <span>{text}</span>;
    }

    // Escape special regex characters in the search query
    const escapedQuery = searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    
    // Create case-insensitive regex with global flag
    const regex = new RegExp(`(${escapedQuery})`, 'gi');
    
    // Split text by matches and create array of parts with match indicators
    const parts = text.split(regex);
    
    const lowerQuery = searchQuery.toLowerCase();

    return (
        <span>
            {parts.map((part, index) => {
                // Check if this part matches the search query (case-insensitive)
                const isMatch = part.toLowerCase() === lowerQuery;

                if (isMatch) {
                    return (
                        <span
                            key={index}
                            className="bg-yellow-200 text-gray-900 rounded-sm px-0.5 font-medium"
                        >
                            {part}
                        </span>
                    );
                }

                return <span key={index}>{part}</span>;
            })}
        </span>
    );
}
//#endregion

export interface TableFooterProps {
    store: SharedMedicalHistoryStore;
    onItemAdded?: () => void;
}

export function TableFooter({ store, onItemAdded }: TableFooterProps) {
    const [search, setSearch] = useState("");
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    // Close popover on outside click
    useEffect(() => {
        function handleClickOutside(e: MouseEvent) {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleAddItem = (item: MedicalHistoryEditable) => {
        store.addItem(item);
        setSearch("");
        setIsOpen(false);
        // Notify parent to scroll to bottom
        onItemAdded?.();
    };

    return (
        <Observer>
            {() => {
                const searchableItems = store.searchableItems;

                const filtered = search.trim()
                    ? searchableItems.filter((item) =>
                        item.name.toLowerCase().includes(search.trim().toLowerCase())
                    )
                    : searchableItems;

                return (
                    <tfoot className="sticky bottom-0 z-10">
                        <tr>
                            <td colSpan={99}>
                                <div ref={containerRef} className="relative bg-(--table-footer-bg) border-t border-(--table-border-color)">
                                    {/* Search Input */}
                                    <div className="flex items-center gap-2 px-3 py-2">
                                        <Search className="w-4 h-4 text-(--color-text-tertiary) shrink-0" />
                                        <input
                                            type="text"
                                            value={search}
                                            onChange={(e) => {
                                                setSearch(e.target.value);
                                                setIsOpen(true);
                                            }}
                                            onFocus={() => setIsOpen(true)}
                                            placeholder="Search and add more items..."
                                            className="w-full text-sm bg-transparent outline-none text-(--color-text-default) placeholder:text-(--input-placeholder-color)"
                                        />
                                    </div>

                                    {/* Popover Results */}
                                    {isOpen && filtered.length > 0 && (
                                        <div className="absolute bottom-full left-0 right-0 mb-px bg-surface border border-(--popover-border-color) rounded-t-(--popover-border-radius) shadow-(--popover-shadow) max-h-[200px] overflow-y-auto">
                                            {filtered.map((item) => (
                                                <button
                                                    key={item.medicalHistoryMasterId}
                                                    type="button"
                                                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-left text-(--color-text-default) hover:bg-(--dropdown-item-hover-bg) cursor-pointer transition-colors"
                                                    onClick={() => handleAddItem(item)}
                                                >
                                                    <Plus className="w-3.5 h-3.5 text-(--color-primary) shrink-0" />
                                                    {highlightSearchMatch(item.name, search)}
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {/* No results state */}
                                    {isOpen && search.trim() && filtered.length === 0 && (
                                        <div className="absolute bottom-full left-0 right-0 mb-px bg-surface border border-(--popover-border-color) rounded-t-(--popover-border-radius) shadow-(--popover-shadow) px-3 py-3">
                                            <p className="text-sm text-(--color-text-tertiary) text-center">No matching items found</p>
                                        </div>
                                    )}
                                </div>
                            </td>
                        </tr>
                    </tfoot>
                );
            }}
        </Observer>
    );
}
