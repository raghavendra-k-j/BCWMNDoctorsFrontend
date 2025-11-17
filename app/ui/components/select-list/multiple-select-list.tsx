import { Check, Search, Minus } from "lucide-react"
import { useMemo, useState, type ReactNode } from "react"
import { cn } from "../../utils/cn"
import { Button } from "../button"
import { Popover, PopoverContent, PopoverTrigger } from "../popover"

export type MultipleSelectListItemKey = string | number

export interface MultipleSelectListProps<T = any> {
    options: T[]
    selectedOptionKeys: Set<MultipleSelectListItemKey>
    onOptionsConfirmed: (keys: Set<MultipleSelectListItemKey>) => void
    keyExtractor: (value: T) => MultipleSelectListItemKey
    itemRenderer: (value: T, isSelected: boolean, toggle: () => void) => ReactNode
    searchKey?: (option: T) => string
    searchPlaceholder?: string
    noResultsMessage?: string
    trigger: ReactNode
    scrollAreaClassName?: string
    heading?: ReactNode
    showSelectAll?: boolean
}

export function MultipleSelectList<T = any>({
    options,
    selectedOptionKeys,
    onOptionsConfirmed,
    keyExtractor,
    itemRenderer,
    searchKey,
    searchPlaceholder = "Search...",
    noResultsMessage = "No results found",
    trigger,
    scrollAreaClassName,
    heading,
    showSelectAll = true,
}: MultipleSelectListProps<T>) {
    const [isOpen, setIsOpen] = useState(false)
    const [activeKeys, setActiveKeys] = useState(selectedOptionKeys)
    const [searchQuery, setSearchQuery] = useState("")

    const filteredOptions = useMemo(() => {
        if (!searchQuery.trim() || !searchKey) return options
        const query = searchQuery.trim().toLowerCase()
        return options.filter(opt => searchKey(opt).toLowerCase().includes(query))
    }, [options, searchQuery, searchKey])

    const selectionState = useMemo(() => {
        const allKeys = filteredOptions.map(opt => keyExtractor(opt))
        const selectedCount = allKeys.filter(key => activeKeys.has(key)).length

        if (selectedCount === 0) return 'none'
        if (selectedCount === allKeys.length) return 'all'
        return 'some'
    }, [filteredOptions, activeKeys, keyExtractor])

    const toggle = (key: MultipleSelectListItemKey) => {
        setActiveKeys(prev => {
            const next = new Set(prev)
            next.has(key) ? next.delete(key) : next.add(key)
            return next
        })
    }

    const selectAll = () => {
        setActiveKeys(prev => {
            const next = new Set(prev)
            filteredOptions.forEach(opt => next.add(keyExtractor(opt)))
            return next
        })
    }

    const unselectAll = () => {
        setActiveKeys(prev => {
            const next = new Set(prev)
            filteredOptions.forEach(opt => next.delete(keyExtractor(opt)))
            return next
        })
    }

    const toggleSelectAll = () => {
        if (selectionState === 'all') {
            unselectAll()
        } else {
            selectAll()
        }
    }

    const confirm = () => {
        onOptionsConfirmed(activeKeys)
        setIsOpen(false)
    }

    const cancel = () => {
        setActiveKeys(selectedOptionKeys)
        setIsOpen(false)
    }

    const handleOpenChange = (open: boolean) => {
        if (open) {
            setActiveKeys(selectedOptionKeys)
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
                        />
                    </div>
                )}

                {showSelectAll && filteredOptions.length > 0 && (
                    <div className="px-1 py-1 border-b border-neutral-200">
                        <div
                            className="cursor-pointer hover:bg-primary-50 px-2 py-1.5 rounded select-none flex items-center gap-4 text-default text-sm"
                            onClick={toggleSelectAll}
                        >
                            <div className={cn(
                                "size-4 flex items-center justify-center shrink-0 rounded-sm",
                                selectionState === 'all' ? "bg-primary border-primary" :
                                    selectionState === 'some' ? "bg-primary border-primary" :
                                        "border border-neutral-300"
                            )}>
                                {selectionState === 'all' && <Check strokeWidth={3} className="size-3.5 text-white" />}
                                {selectionState === 'some' && <Minus strokeWidth={3} className="size-3.5 text-white" />}
                            </div>
                            <span className="font-medium">Select All</span>
                        </div>
                    </div>
                )}

                <div className={cn("w-full overflow-y-auto p-1 max-h-60", scrollAreaClassName)}>
                    {filteredOptions.map(opt => itemRenderer(opt, activeKeys.has(keyExtractor(opt)), () => toggle(keyExtractor(opt))))}
                    {filteredOptions.length === 0 && searchQuery.trim() && (
                        <div className="text-center text-secondary text-sm py-4">{noResultsMessage}</div>
                    )}
                </div>

                <div className="border-t border-default px-2 py-2 flex justify-end gap-2">
                    <Button variant="ghost" size="sm" onClick={cancel}>Cancel</Button>
                    <Button variant="default" size="sm" onClick={confirm}>Confirm</Button>
                </div>
            </PopoverContent>
        </Popover>
    )
}

export function MultipleSelectListItem({ label, isSelected, onToggle }: { label: ReactNode; isSelected: boolean; onToggle: () => void }) {
    return (
        <div
            className="cursor-pointer hover:bg-primary-50 px-2 py-1.5 rounded select-none flex items-center gap-4 text-default text-base-m"
            onClick={onToggle}
        >
            <div className={cn("size-4 flex items-center justify-center shrink-0 rounded-sm", isSelected ? "bg-primary border-primary" : "border border-neutral-300")}>
                {isSelected && <Check strokeWidth={3} className="size-3.5 text-white" />}
            </div>
            {label}
        </div>
    )
}