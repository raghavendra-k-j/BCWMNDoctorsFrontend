import { cn } from "@/ui/utils/cn";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover";
import { Check, Search } from "lucide-react"
import { useEffect, useMemo, useState, type ReactNode, useCallback } from "react"
import { Button } from "@/ui/components/button/button"
import { Center } from "@/ui/components/center/center"
import { Spinner } from "@/ui/components/spinner"

export type AsyncMultipleSelectListItemKey = string | number

export interface AsyncMultipleSelectListProps<T = any> {
    loadOptions: (query: string) => Promise<T[]>
    selectedOptionKeys: Set<AsyncMultipleSelectListItemKey>
    onOptionsConfirmed?: (keys: Set<AsyncMultipleSelectListItemKey>) => void
    onSelectionChange?: (keys: Set<AsyncMultipleSelectListItemKey>) => void
    keyExtractor: (value: T) => AsyncMultipleSelectListItemKey
    itemRenderer: (value: T, isSelected: boolean, toggle: () => void) => ReactNode
    searchKey?: (option: T) => string
    searchPlaceholder?: string
    noResultsMessage?: string
    trigger: ReactNode
    scrollAreaClassName?: string
    footer?: ReactNode
    onOpenChange?: (open: boolean) => void
    currentPage?: number
    pageSize?: number
    heading?: ReactNode
    errorRenderer?: (error: Error, retry: () => void) => ReactNode
    onDataLoaded?: (data: T[]) => void
    maxSelection?: number
    limitErrorMessage?: string
    initialMessage?: string
}

export function AsyncMultipleSelectList<T = any>({
    loadOptions,
    selectedOptionKeys,
    onOptionsConfirmed,
    onSelectionChange,
    keyExtractor,
    itemRenderer,
    searchKey,
    searchPlaceholder = "Search...",
    noResultsMessage = "No results found",
    trigger,
    scrollAreaClassName,
    footer,
    onOpenChange: onOpenChangeProp,
    currentPage,
    pageSize,
    heading,
    errorRenderer,
    onDataLoaded,
    maxSelection,
    limitErrorMessage,
    initialMessage,
}: AsyncMultipleSelectListProps<T>) {
    const [isOpen, setIsOpen] = useState(false)
    const [activeKeys, setActiveKeys] = useState(selectedOptionKeys)
    const [searchQuery, setSearchQuery] = useState("")
    const [limitError, setLimitError] = useState<string | null>(null)

    // Async state
    const [options, setOptions] = useState<T[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<Error | null>(null)
    const [isLoaded, setIsLoaded] = useState(false)

    const filteredOptions = options;

    const selectionState = useMemo(() => {
        const allKeys = filteredOptions.map(opt => keyExtractor(opt))
        const selectedCount = allKeys.filter(key => activeKeys.has(key)).length

        if (selectedCount === 0) return 'none'
        if (selectedCount === allKeys.length) return 'all'
        return 'some'
    }, [filteredOptions, activeKeys, keyExtractor])

    const loadData = useCallback(async (force = false, query = searchQuery) => {
        if (isLoading || (isLoaded && !force)) return

        setIsLoading(true)
        setError(null)

        try {
            const data = await loadOptions(query)
            setOptions(data)
            onDataLoaded?.(data)
            setIsLoaded(true)
        } catch (err) {
            setError(err as Error)
        } finally {
            setIsLoading(false)
        }
    }, [isLoaded, isLoading, loadOptions, searchQuery])

    const retry = () => {
        setIsLoaded(false)
        setError(null)
        loadData(true)
    }

    // Effect for handling isOpen, currentPage, and pageSize changes
    useEffect(() => {
        if (isOpen) {
            if (initialMessage && !searchQuery.trim()) {
                setOptions([]);
                setIsLoaded(true);
                return;
            }
            loadData(true);
        }
    }, [isOpen, currentPage, pageSize, loadOptions, initialMessage]);

    // Effect for debounced search
    useEffect(() => {
        if (isOpen && isLoaded) {
            if (initialMessage && !searchQuery.trim()) {
                setOptions([]);
                return;
            }
            const timer = setTimeout(() => {
                loadData(true, searchQuery);
            }, 300);
            return () => clearTimeout(timer);
        }
    }, [searchQuery, isOpen, isLoaded, loadOptions, initialMessage]);

    const toggle = (key: AsyncMultipleSelectListItemKey) => {
        const next = new Set(activeKeys)
        if (next.has(key)) {
            next.delete(key)
            setLimitError(null)
        } else {
            if (maxSelection && next.size >= maxSelection) {
                setLimitError(limitErrorMessage || `You can select up to ${maxSelection} items only`)
                return
            }
            next.add(key)
            setLimitError(null)
        }
        setActiveKeys(next)
    }

    const confirmSelection = () => {
        onSelectionChange?.(activeKeys)
        onOptionsConfirmed?.(activeKeys)
        setIsOpen(false)
    }

    const cancelSelection = () => {
        setActiveKeys(selectedOptionKeys)
        setLimitError(null)
        setIsOpen(false)
    }

    const handleOpenChange = (open: boolean) => {
        if (!open) {
            setActiveKeys(selectedOptionKeys)
            setLimitError(null)
        }
        setIsOpen(open)
        onOpenChangeProp?.(open)
        if (open) {
            setSearchQuery("")
            setLimitError(null)
        }
    }

    useEffect(() => {
        setActiveKeys(selectedOptionKeys)
    }, [selectedOptionKeys])

    return (
        <Popover open={isOpen} onOpenChange={handleOpenChange}>
            <PopoverTrigger asChild>{trigger}</PopoverTrigger>

            {/* FIX: flex flex-col + dynamic max-h so footer is always visible */}
            <PopoverContent className="p-0 w-[var(--radix-popover-trigger-width)] flex flex-col overflow-hidden max-h-[min(400px,var(--radix-popover-content-available-height))]">

                {/* Fixed heading — never scrolls */}
                {heading && (
                    <div className="px-3 py-2 border-b border-default shrink-0">
                        <div className="text-sm font-medium text-default">{heading}</div>
                    </div>
                )}

                {/* Fixed search bar — never scrolls */}
                {searchKey && (
                    <div className="flex items-center border-b border-neutral-200 px-3 py-1 gap-2 shrink-0">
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

                {/* FIX: flex-1 min-h-0 replaces max-h-60 so this shrinks to give room to footer */}
                <div className={cn("w-full overflow-y-auto p-1 flex-1 min-h-0 min-h-[80px] flex flex-col", scrollAreaClassName)}>
                    {isLoading && !isLoaded && (
                        <Center className="py-8 w-full">
                            <Spinner />
                        </Center>
                    )}

                    {error && (
                        <Center className="py-4 px-2 w-full">
                            {errorRenderer ? (
                                errorRenderer(error, retry)
                            ) : (
                                <div className="text-center">
                                    <p className="text-sm text-red-600 mb-2">Failed to load options</p>
                                    <Button size="sm" variant="outline" onClick={retry}>
                                        Retry
                                    </Button>
                                </div>
                            )}
                        </Center>
                    )}

                    {isLoaded && !error && (
                        <div className="flex flex-col w-full h-full">
                            {initialMessage && !searchQuery.trim() ? (
                                <div className="text-center text-secondary text-sm py-8 w-full px-4">
                                    {initialMessage}
                                </div>
                            ) : filteredOptions.length > 0 ? (
                                filteredOptions.map(opt => (
                                    <div key={keyExtractor(opt)}>
                                        {itemRenderer(opt, activeKeys.has(keyExtractor(opt)), () => toggle(keyExtractor(opt)))}
                                    </div>
                                ))
                            ) : (
                                searchQuery.trim() && (
                                    <div className="text-center text-secondary text-sm py-8 w-full">
                                        {noResultsMessage}
                                    </div>
                                )
                            )}
                        </div>
                    )}
                </div>

                {/* Fixed limit error — never scrolls */}
                {limitError && (
                    <div className="px-3 py-1.5 bg-destructive/10 border-t border-destructive/20 shrink-0">
                        <p className="text-[11px] font-medium text-destructive">{limitError}</p>
                    </div>
                )}

                {/* Fixed footer buttons — always visible at bottom */}
                <div className="px-2 py-2 border-t border-default flex justify-between items-center bg-neutral-50/50 shrink-0">
                    <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                            setActiveKeys(new Set())
                            setLimitError(null)
                        }}
                        className="h-8 text-xs"
                    >
                        Reset
                    </Button>
                    <div className="flex gap-2">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={cancelSelection}
                            className="h-8 text-xs"
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="default"
                            size="sm"
                            onClick={confirmSelection}
                            className="h-8 text-xs bg-primary hover:bg-primary/90"
                        >
                            Apply
                        </Button>
                    </div>
                </div>

                {/* Fixed custom footer — never scrolls */}
                {footer && (
                    <div className="border-t border-default shrink-0">
                        {footer}
                    </div>
                )}
            </PopoverContent>
        </Popover>
    )
}

export function AsyncMultipleSelectListItem({
    label,
    secondaryLabel,
    isSelected,
    onToggle
}: {
    label: ReactNode
    secondaryLabel?: ReactNode
    isSelected: boolean
    onToggle: () => void
}) {
    return (
        <div
            className="cursor-pointer hover:bg-primary-50 px-2 py-1.5 rounded select-none flex items-center gap-4 text-default"
            onClick={onToggle}
        >
            <div className={cn(
                "size-4 flex items-center justify-center shrink-0 rounded-sm",
                isSelected ? "bg-primary border-primary" : "border border-neutral-300"
            )}>
                {isSelected && <Check strokeWidth={3} className="size-3.5 text-white" />}
            </div>
            <div className="flex flex-col gap-0.5">
                <div className="text-sm font-medium leading-none">{label}</div>
                {secondaryLabel && (
                    <div className="text-xs text-secondary italic leading-none">
                        {secondaryLabel}
                    </div>
                )}
            </div>
        </div>
    )
}