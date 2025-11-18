"use client"

import * as React from "react"
import { CheckIcon, ChevronsUpDownIcon } from "lucide-react"

import { cn } from "@/ui/utils/cn"
import { Button } from "@/ui/components/button/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/ui/components/command/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/ui/components/popover/popover-view"

export interface ComboboxOption {
  value: string
  label: string
}

export interface ComboboxProps {
  options: ComboboxOption[]
  value?: string | string[]
  onValueChange?: (value: string | string[]) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyMessage?: string
  className?: string
  disabled?: boolean
  width?: string
  multiple?: boolean
}

export function Combobox({
  options,
  value,
  onValueChange,
  placeholder = "Select framework...",
  searchPlaceholder = "Search framework...",
  emptyMessage = "No framework found.",
  className,
  disabled = false,
  width = "w-[200px]",
  multiple = false,
}: ComboboxProps) {
  const [open, setOpen] = React.useState(false)

  const selectedValues = Array.isArray(value) ? value : value ? [value] : []
  const selectedOptions = options.filter((option) => selectedValues.includes(option.value))

  const displayText = multiple
    ? selectedOptions.length > 0
      ? selectedOptions.map(opt => opt.label).join(', ')
      : placeholder
    : selectedOptions[0]?.label || placeholder

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn(`${width} justify-between`, className)}
          disabled={disabled}
        >
          <span className="truncate">{displayText}</span>
          <ChevronsUpDownIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className={cn(`${width} p-0 bg-surface border border-default shadow-lg`, className)}>
        <Command>
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList>
            <CommandEmpty className="text-secondary">{emptyMessage}</CommandEmpty>
            <CommandGroup>
              {options.map((option) => {
                const isSelected = selectedValues.includes(option.value)
                return (
                  <CommandItem
                    key={option.value}
                    value={option.value}
                    onSelect={() => {
                      if (multiple) {
                        const newValues = isSelected
                          ? selectedValues.filter(v => v !== option.value)
                          : [...selectedValues, option.value]
                        onValueChange?.(newValues)
                      } else {
                        onValueChange?.(isSelected ? "" : option.value)
                        setOpen(false)
                      }
                    }}
                    className="text-default hover:bg-surface data-[selected=true]:bg-primary-50 data-[selected=true]:text-primary-700"
                  >
                    <CheckIcon
                      className={cn(
                        "mr-2 h-4 w-4 text-primary-600",
                        isSelected ? "opacity-100" : "opacity-0"
                      )}
                    />
                    {option.label}
                  </CommandItem>
                )
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}