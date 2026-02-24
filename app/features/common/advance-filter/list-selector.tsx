import { cn } from "@/ui/utils/cn";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover";
import { Check, Search, Minus } from "lucide-react"
import { useEffect, useMemo, useState, type ReactNode } from "react"
import { Button } from "@/ui/components/button/button"
import { Center } from "@/ui/components/center/center"
import { Spinner } from "@/ui/components/spinner"

export type AsyncMultipleSelectListItemKey = string | number

export interface AsyncMultipleSelectListProps<T = any> {
    loadOptions: () => Promise<T[]>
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
    heading?: ReactNode
    errorRenderer?: (error: Error, retry: () => void) => ReactNode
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
    heading,
    errorRenderer,
}: AsyncMultipleSelectListProps<T>) {
    const [isOpen, setIsOpen] = useState(false)
    const [activeKeys, setActiveKeys] = useState(selectedOptionKeys)
    const [searchQuery, setSearchQuery] = useState("")

    // Async state
    const [options, setOptions] = useState<T[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<Error | null>(null)
    const [isLoaded, setIsLoaded] = useState(false)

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

    const loadData = async () => {
        if (isLoading || isLoaded) return

        setIsLoading(true)
        setError(null)

        try {
            const data = await loadOptions()
            setOptions(data)
            setIsLoaded(true)
        } catch (err) {
            setError(err as Error)
        } finally {
            setIsLoading(false)
        }
    }

    const retry = () => {
        setIsLoaded(false)
        setError(null)
        loadData()
    }

    useEffect(() => {
        if (!isLoaded && !isLoading) {
            loadData()
        }
    }, [])

    const toggle = (key: AsyncMultipleSelectListItemKey) => {
        const next = new Set(activeKeys)
        next.has(key) ? next.delete(key) : next.add(key)
        setActiveKeys(next)
        onSelectionChange?.(next)
    }

    const toggleSelectAll = () => {
        const next = new Set(activeKeys)
        if (selectionState === 'all') {
            filteredOptions.forEach(opt => next.delete(keyExtractor(opt)))
        } else {
            filteredOptions.forEach(opt => next.add(keyExtractor(opt)))
        }
        setActiveKeys(next)
        onSelectionChange?.(next)
    }

    const confirm = () => {
        onOptionsConfirmed?.(activeKeys)
        setIsOpen(false)
    }

    const cancel = () => {
        setActiveKeys(selectedOptionKeys)
        setIsOpen(false)
    }

    const handleOpenChange = (open: boolean) => {
        setIsOpen(open)
        if (open) {
            setSearchQuery("")
            if (!isLoaded && !isLoading) {
                loadData()
            }
        }
    }

    useEffect(() => {
        setActiveKeys(selectedOptionKeys)
    }, [selectedOptionKeys])

    useEffect(() => {
        if (!isLoaded && !isLoading) {
            loadData()
        }
    }, [])
    return (
        <Popover open={isOpen} onOpenChange={handleOpenChange}>
            <PopoverTrigger asChild>{trigger}</PopoverTrigger>
            <PopoverContent className="p-0 min-w-(--radix-popover-trigger-width) w-fit max-w-[400px]">
                {isLoading && (
                    <Center className="py-8">
                        <Spinner />
                    </Center>
                )}

                {error && (
                    <Center className="py-4 px-2">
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
                    <>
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

                        <div className={cn("w-full overflow-y-auto p-1 max-h-60", scrollAreaClassName)}>
                            {filteredOptions.map(opt =>
                                itemRenderer(opt, activeKeys.has(keyExtractor(opt)), () => toggle(keyExtractor(opt)))
                            )}
                            {filteredOptions.length === 0 && searchQuery.trim() && (
                                <div className="text-center text-secondary text-sm py-4">{noResultsMessage}</div>
                            )}
                        </div>

                        
                        
                    </>
                )}
            </PopoverContent>
        </Popover>
    )
}

export function AsyncMultipleSelectListItem({
    label,
    isSelected,
    onToggle
}: {
    label: ReactNode
    isSelected: boolean
    onToggle: () => void
}) {
    return (
        <div
            className="cursor-pointer hover:bg-primary-50 px-2 py-1.5 rounded select-none flex items-center gap-4 text-default text-base-m"
            onClick={onToggle}
        >
            <div className={cn(
                "size-4 flex items-center justify-center shrink-0 rounded-sm",
                isSelected ? "bg-primary border-primary" : "border border-neutral-300"
            )}>
                {isSelected && <Check strokeWidth={3} className="size-3.5 text-white" />}
            </div>
            {label}
        </div>
    )
}