import { Search } from "lucide-react"
import { useMemo, useState, type ReactNode } from "react"
import { cn } from "../../utils/cn"
import { Popover, PopoverContent, PopoverTrigger } from "../popover"

export type SingleSelectListItemKey = string | number

export interface SingleSelectListProps<T = any> {
    options: T[]
    selectedOptionKey: SingleSelectListItemKey | null
    onOptionSelected: (key: SingleSelectListItemKey | null) => void
    keyExtractor: (value: T) => SingleSelectListItemKey
    itemRenderer: (value: T, isSelected: boolean, onSelect: () => void) => ReactNode
    searchKey?: (option: T) => string
    searchPlaceholder?: string
    noResultsMessage?: string
    trigger: ReactNode
    scrollAreaClassName?: string
    heading?: ReactNode
    allowClear?: boolean
    clearLabel?: string
}

export function SingleSelectList<T = any>({
    options,
    selectedOptionKey,
    onOptionSelected,
    keyExtractor,
    itemRenderer,
    searchKey,
    searchPlaceholder = "Search...",
    noResultsMessage = "No results found",
    trigger,
    scrollAreaClassName,
    heading,
    allowClear = false,
    clearLabel = "Clear Selection",
}: SingleSelectListProps<T>) {
    const [isOpen, setIsOpen] = useState(false)
    const [searchQuery, setSearchQuery] = useState("")

    const filteredOptions = useMemo(() => {
        if (!searchQuery.trim() || !searchKey) return options
        const query = searchQuery.trim().toLowerCase()
        return options.filter(opt => searchKey(opt).toLowerCase().includes(query))
    }, [options, searchQuery, searchKey])

    const selectOption = (key: SingleSelectListItemKey | null) => {
        onOptionSelected(key)
        setIsOpen(false)
    }

    const handleOpenChange = (open: boolean) => {
        if (!open) {
            setSearchQuery("")
        }
        setIsOpen(open)
    }

    return (
        <Popover open={isOpen} onOpenChange={handleOpenChange}>
            <PopoverTrigger asChild>{trigger}</PopoverTrigger>
            <PopoverContent className="p-0 min-w-(--radix-popover-trigger-width) w-fit max-w-[400px]">
                {heading && (
                    <div className="px-3 py-2 border-b border-default">
                        <div className="text-sm font-medium text-default">{heading}</div>
                    </div>
                )}

                {searchKey && (
                    <div className="flex items-center border-b border-neutral-200 px-3 py-1 gap-2">
                        <Search className="text-secondary" size={18} />
                        <input
                            type="search"
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            placeholder={searchPlaceholder}
                            className="pl-3 pr-2 py-1 text-sm w-full border-0 bg-transparent outline-none"
                            autoFocus
                        />
                    </div>
                )}

                <div className={cn("w-full overflow-y-auto p-1 max-h-60", scrollAreaClassName)}>
                    {allowClear && !searchQuery.trim() && (
                        <>
                            <SingleSelectListItem
                                label={clearLabel}
                                isSelected={selectedOptionKey === null}
                                onSelect={() => selectOption(null)}
                            />
                            {filteredOptions.length > 0 && (
                                <div className="border-b border-neutral-200 my-1" />
                            )}
                        </>
                    )}

                    {filteredOptions.map(opt => {
                        const key = keyExtractor(opt)
                        return itemRenderer(opt, selectedOptionKey === key, () => selectOption(key))
                    })}

                    {filteredOptions.length === 0 && searchQuery.trim() && (
                        <div className="text-center text-secondary text-sm py-4">{noResultsMessage}</div>
                    )}

                    {filteredOptions.length === 0 && !searchQuery.trim() && options.length === 0 && (
                        <div className="text-center text-secondary text-sm py-4">No options available</div>
                    )}
                </div>
            </PopoverContent>
        </Popover>
    )
}

export function SingleSelectListItem({
    label,
    isSelected,
    onSelect
}: {
    label: ReactNode
    isSelected: boolean
    onSelect: () => void
}) {
    return (
        <div
            className="cursor-pointer hover:bg-primary-50 px-2 py-1.5 rounded select-none flex items-center gap-4 text-default text-base-m"
            onClick={onSelect}
        >
            <div className={cn(
                "size-4 flex items-center justify-center shrink-0 rounded-full",
                isSelected ? "ring-2 ring-primary" : "border border-neutral-300"
            )}>
                {isSelected && <div className="bg-primary size-2 rounded-full" />}
            </div>
            {label}
        </div>
    )
}