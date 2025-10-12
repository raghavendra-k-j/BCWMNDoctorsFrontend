import { cn } from "@/ui/utils/cn"
import * as PopoverPrimitive from "@radix-ui/react-popover"
import { Check, ChevronDown, Circle, Search, X } from "lucide-react"
import type { ComponentRef, ReactNode } from "react"
import { forwardRef, useMemo, useState } from "react"

export interface SelectListOption<T = any> {
  label: string | React.ReactNode
  value: T
  disabled?: boolean
}

export interface SearchOptions<T = any> {
  placeholder?: string
  searchFunction?: (option: SelectListOption<T>, query: string) => boolean
}

export interface SelectListProps<T = any> {
  options: SelectListOption<T>[]
  value?: T | T[] | null
  onValueChange?: (value: T | T[] | null) => void
  multiple?: boolean
  placeholder?: string
  disabled?: boolean
  className?: string
  keyExtractor?: (value: T) => string | number
  itemRenderer?: (value: T) => string | React.ReactNode
  searchOptions?: SearchOptions<T>
  selectedItemRenderer?: (value: T, index: number) => ReactNode
  selectedItemsRenderer?: (values: T[]) => ReactNode
  trigger?: (selectedItemsDisplay: ReactNode, isOpen: boolean) => ReactNode
}

interface SearchInputProps {
  searchQuery: string
  onSearchChange: (query: string) => void
  onClearSearch: () => void
  placeholder: string
}

const SearchInput = ({ searchQuery, onSearchChange, onClearSearch, placeholder }: SearchInputProps) => (
  <div className="p-2 border-b border-default">
    <div className="relative">
      <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input
        type="text"
        placeholder={placeholder}
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        className="w-full pl-8 pr-8 py-1.5 text-sm bg-transparent border-none outline-none placeholder:text-muted-foreground focus:outline-none"
        onClick={(e) => e.stopPropagation()}
        autoFocus
      />
      {searchQuery && (
        <button
          type="button"
          onClick={onClearSearch}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  </div>
)

interface SelectedItemsProps<T> {
  values: T[]
  keyExtractor: (value: T) => string | number
  itemRenderer: (value: T) => string | React.ReactNode
  multiple: boolean
  selectedItemRenderer?: (value: T, index: number) => ReactNode
  selectedItemsRenderer?: (values: T[]) => ReactNode
  onRemove: (value: T) => void
}

const SelectedItems = <T,>({
  values,
  keyExtractor,
  itemRenderer,
  multiple,
  selectedItemRenderer,
  selectedItemsRenderer,
  onRemove
}: SelectedItemsProps<T>) => {
  if (values.length === 0) return null

  if (selectedItemsRenderer && multiple) {
    return <>{selectedItemsRenderer(values)}</>
  }

  return (
    <>
      {values.map((value, index) => (
        selectedItemRenderer ? (
          <div key={keyExtractor(value)}>
            {selectedItemRenderer(value, index)}
          </div>
        ) : (
          <span
            key={keyExtractor(value)}
            className={cn(
              "inline-flex items-center gap-1 rounded-[var(--input-radius)] px-2 py-1 text-xs",
              multiple
                ? "bg-primary/10 text-primary"
                : "bg-secondary text-secondary-foreground"
            )}
          >
            {itemRenderer(value)}
            {multiple && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onRemove(value)
                }}
                className="ml-1 hover:bg-primary/20 rounded-sm p-0.5"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </span>
        )
      ))}
    </>
  )
}

interface OptionItemProps<T> {
  option: SelectListOption<T>
  isSelected: boolean
  multiple: boolean
  keyExtractor: (value: T) => string | number
  onSelect: (option: SelectListOption<T>) => void
}

interface SelectionIndicatorProps {
  isSelected: boolean
  multiple: boolean
}

const SelectionIndicator = ({ isSelected, multiple }: SelectionIndicatorProps) => (
  <div className={cn(
    "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-all",
    multiple ? "rounded-md" : "rounded-full",
    isSelected
      ? "border-primary-600 bg-primary-600 shadow-sm"
      : "border-neutral-300 bg-white"
  )}>
    {isSelected && (
      multiple ? (
        <Check className="h-3.5 w-3.5 text-white stroke-[3]" />
      ) : (
        <Circle className="h-2.5 w-2.5 fill-white text-white" />
      )
    )}
  </div>
)

const OptionItem = <T,>({ option, isSelected, multiple, keyExtractor, onSelect }: OptionItemProps<T>) => (
  <div
    key={keyExtractor(option.value)}
    className={cn(
      "relative flex w-full cursor-pointer select-none items-center gap-3 rounded-[var(--dropdown-border-radius)] py-2.5 px-3 text-sm outline-none transition-colors",
      "hover:bg-neutral-50 focus:bg-neutral-50",
      option.disabled && "pointer-events-none opacity-50",
      isSelected && "bg-primary-50/50"
    )}
    onClick={() => onSelect(option)}
  >
    <SelectionIndicator isSelected={isSelected} multiple={multiple} />

    <div className="flex-1 truncate">
      {option.label}
    </div>
  </div>
)

const SelectList = forwardRef<
  ComponentRef<typeof PopoverPrimitive.Trigger>,
  SelectListProps
>(({
  options,
  value,
  onValueChange,
  multiple = false,
  placeholder = "Select an option...",
  disabled = false,
  className,
  keyExtractor = (value) => String(value),
  itemRenderer = (value) => String(value),
  searchOptions = {},
  selectedItemRenderer,
  selectedItemsRenderer,
  trigger,
  ...props
}, ref) => {
  const [open, setOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  const searchable = !!searchOptions

  const {
    placeholder: searchPlaceholder = "Search...",
    searchFunction,
  } = searchOptions || {}

  const defaultSearchFunction = (option: SelectListOption, query: string): boolean => {
    const label = typeof option.label === 'string' ? option.label : ''
    return label.toLowerCase().includes(query.toLowerCase())
  }

  const filteredOptions = useMemo(() => {
    if (!searchable || !searchQuery.trim()) {
      return options
    }
    const searchFn = searchFunction || defaultSearchFunction
    return options.filter(option => searchFn(option, searchQuery))
  }, [options, searchQuery, searchable, searchFunction])

  const currentValue = multiple
    ? (Array.isArray(value) ? value : [])
    : (value !== null && value !== undefined ? [value] : [])

  const handleSelect = (option: SelectListOption) => {
    if (option.disabled) return

    if (multiple) {
      const isSelected = currentValue.some(v => keyExtractor(v) === keyExtractor(option.value))
      const newValue = isSelected
        ? currentValue.filter(v => keyExtractor(v) !== keyExtractor(option.value))
        : [...currentValue, option.value]
      onValueChange?.(newValue)
    } else {
      onValueChange?.(option.value)
      setOpen(false)
    }
  }

  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen)
    if (!newOpen) {
      setSearchQuery("")
    }
  }

  const handleRemove = (itemValue: any) => {
    if (multiple) {
      const newValue = currentValue.filter(v => keyExtractor(v) !== keyExtractor(itemValue))
      onValueChange?.(newValue)
    }
  }

  const handleClearSearch = () => {
    setSearchQuery("")
  }

  const selectedLabels = currentValue.map(v => itemRenderer(v))

  const selectedItemsDisplay = (
    <div className="flex flex-1 flex-wrap gap-1">
      {selectedLabels.length > 0 ? (
        <SelectedItems
          values={currentValue}
          keyExtractor={keyExtractor}
          itemRenderer={itemRenderer}
          multiple={multiple}
          selectedItemRenderer={selectedItemRenderer}
          selectedItemsRenderer={selectedItemsRenderer}
          onRemove={handleRemove}
        />
      ) : (
        <span className="text-tertiary">{placeholder}</span>
      )}
    </div>
  )

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={handleOpenChange}>
      <PopoverPrimitive.Trigger asChild>
        {trigger ? (
          trigger(selectedItemsDisplay, open)
        ) : (
          <button
            ref={ref}
            type="button"
            disabled={disabled}
            className={cn(
              "flex min-h-10 w-full items-center justify-between rounded-[var(--input-radius)] border border-default bg-surface px-3 py-2 text-sm ring-offset-background placeholder:text-tertiary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
              className
            )}
            {...props}
          >
            {selectedItemsDisplay}
            <ChevronDown className="h-4 w-4 opacity-50" />
          </button>
        )}
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="start"
          className="z-50 w-[var(--radix-popover-trigger-width)] rounded-[var(--dropdown-border-radius)] border border-default bg-surface p-1 text-default shadow-[var(--dropdown-shadow)] outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95"
        >
          {searchable && (
            <SearchInput
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onClearSearch={handleClearSearch}
              placeholder={searchPlaceholder}
            />
          )}
          <div className="max-h-60 overflow-y-auto">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => {
                const isSelected = currentValue.some(v => keyExtractor(v) === keyExtractor(option.value))
                return (
                  <OptionItem
                    key={keyExtractor(option.value)}
                    option={option}
                    isSelected={isSelected}
                    multiple={multiple}
                    keyExtractor={keyExtractor}
                    onSelect={handleSelect}
                  />
                )
              })
            ) : (
              <div className="py-6 text-center text-sm text-muted-foreground">
                {searchQuery ? "No options found" : "No options available"}
              </div>
            )}
          </div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  )
})

SelectList.displayName = "SelectList"

export { SelectList }
