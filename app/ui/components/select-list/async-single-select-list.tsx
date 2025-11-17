import { Check, Search, X } from "lucide-react"
import { useEffect, useMemo, useState, type ReactNode } from "react"
import { cn } from "../../utils/cn"
import { Button } from "../button"
import { Popover, PopoverContent, PopoverTrigger } from "../popover"
import { Center } from "../center"
import { Spinner } from "../spinner"

export type AsyncSingleSelectListItemKey = string | number

export interface AsyncSingleSelectListProps<T = any> {
    loadOptions: () => Promise<T[]>
    selectedOptionKey: AsyncSingleSelectListItemKey | null
    onOptionSelected: (key: AsyncSingleSelectListItemKey | null) => void
    keyExtractor: (value: T) => AsyncSingleSelectListItemKey
    itemRenderer: (value: T, isSelected: boolean, onSelect: () => void) => ReactNode
    searchKey?: (option: T) => string
    searchPlaceholder?: string
    noResultsMessage?: string
    trigger: ReactNode
    scrollAreaClassName?: string
    heading?: ReactNode
    allowClear?: boolean
    clearLabel?: string
    errorRenderer?: (error: Error, retry: () => void) => ReactNode
}

export function AsyncSingleSelectList<T = any>({
    loadOptions,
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
    errorRenderer,
}: AsyncSingleSelectListProps<T>) {
    const [isOpen, setIsOpen] = useState(false)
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
        if (isOpen && !isLoaded && !isLoading) {
            loadData()
        }
    }, [isOpen])

    const selectOption = (key: AsyncSingleSelectListItemKey | null) => {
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
                                    autoFocus
                                />
                            </div>
                        )}

                        <div className={cn("w-full overflow-y-auto p-1 max-h-60", scrollAreaClassName)}>
                            {allowClear && selectedOptionKey !== null && !searchQuery.trim() && (
                                <div className="px-2 pb-1 mb-1 border-b border-neutral-200">
                                    <div
                                        className="cursor-pointer hover:bg-red-50 px-2 py-1.5 rounded select-none flex items-center gap-4 text-red-600 text-base-m"
                                        onClick={() => selectOption(null)}
                                    >
                                        <X className="size-4 shrink-0" />
                                        <span>{clearLabel}</span>
                                    </div>
                                </div>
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
                    </>
                )}
            </PopoverContent>
        </Popover>
    )
}

export function AsyncSingleSelectListItem({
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