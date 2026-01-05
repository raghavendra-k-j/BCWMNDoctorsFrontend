"use client"

import * as React from "react"
import { X, ChevronDown, Check } from "lucide-react"
import { cn } from "@/ui/utils/cn"
import { Badge } from "@/ui/components/badge/badge"
import { Button } from "@/ui/components/button/button"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/ui/components/popover"
import { Checkbox } from "@/ui/components/checkbox/checkbox"
import { ScrollArea } from "@/ui/components/scroll-area/scroll-area"
import { Separator } from "@/ui/components/separator/separator"

export interface MultiSelectProps {
    options: string[]
    value: string[]
    onValueChange: (value: string[]) => void
    placeholder?: string
    className?: string
    maxDisplay?: number
}

export function MultiSelection({
    options,
    value = [],
    onValueChange,
    placeholder = "Select options...",
    className,
    maxDisplay = 2,
}: MultiSelectProps) {
    const [open, setOpen] = React.useState(false)

    const handleUnselect = (item: string) => {
        onValueChange(value.filter((i) => i !== item))
    }

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            onValueChange([...options])
        } else {
            onValueChange([])
        }
    }

    const toggleOption = (option: string) => {
        const newValue = value.includes(option)
            ? value.filter((v) => v !== option)
            : [...value, option]
        onValueChange(newValue)
    }

    const isAllSelected = options.length > 0 && value.length === options.length

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <div
                    role="combobox"
                    tabIndex={0}
                    aria-expanded={open}
                    className={cn(
                        "flex items-center w-full justify-between h-auto min-h-11 border border-(--input-border-color) rounded-(--input-radius) px-3 py-2 cursor-pointer bg-white transition-all duration-200 group/trigger shadow-sm",
                        "hover:border-stone-300 hover:shadow-md",
                        open ? "ring-2 ring-primary/10 border-primary shadow-lg scale-[1.005]" : "focus:outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary focus:shadow-md",
                        className
                    )}
                >
                    <div className="flex flex-wrap gap-1.5 items-center flex-1">
                        {value.length > 0 ? (
                            <>
                                {value.slice(0, maxDisplay).map((item) => (
                                    <Badge
                                        key={item}
                                        className={cn(
                                            "rounded-full px-3 py-0.5 border border-primary/20 gap-1.5 font-medium transition-all duration-200 flex items-center group/tag animate-in fade-in zoom-in-95",
                                            "bg-primary/5 text-primary hover:bg-primary/10 hover:border-primary/30 active:scale-95"
                                        )}
                                    >
                                        <span className="text-[12px] tracking-tight">{item}</span>
                                        <div
                                            role="button"
                                            className="p-0.5 hover:bg-primary/20 rounded-full transition-colors cursor-pointer -mr-1"
                                            onClick={(e) => {
                                                e.preventDefault()
                                                e.stopPropagation()
                                                handleUnselect(item)
                                            }}
                                        >
                                            <X className="h-3 w-3 text-primary/60 group-hover/tag:text-primary" />
                                        </div>
                                    </Badge>
                                ))}
                                {value.length > maxDisplay && (
                                    <Badge
                                        className="rounded-full px-3 py-1 border-none bg-stone-100 text-stone-600 font-semibold shadow-sm animate-in fade-in slide-in-from-left-2"
                                    >
                                        +{value.length - maxDisplay} more
                                    </Badge>
                                )}
                            </>
                        ) : (
                            <span className="text-(--input-placeholder-color) font-normal [font-size:var(--input-font-size)] pl-1 translate-y-[0.5px]">
                                {placeholder}
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-3 ml-2 pr-1">
                        {value.length > 0 && (
                            <div
                                role="button"
                                className="p-1.5 hover:bg-stone-100 rounded-full transition-all duration-200 cursor-pointer text-stone-400 hover:text-destructive active:scale-90"
                                onClick={(e) => {
                                    e.preventDefault()
                                    e.stopPropagation()
                                    onValueChange([])
                                }}
                            >
                                <X className="h-4 w-4" />
                            </div>
                        )}
                        <Separator orientation="vertical" className="h-5 bg-stone-200" />
                        <ChevronDown className={cn(
                            "h-4 w-4 text-stone-400 transition-transform duration-300 ease-in-out",
                            open ? "rotate-180 text-primary" : "group-hover/trigger:text-stone-600"
                        )} />
                    </div>
                </div>
            </PopoverTrigger>
            <PopoverContent className="w-[200px] p-0 overflow-hidden" align="start">
                <div className="flex flex-col">
                    <div className="p-1">
                        <div
                            className="flex items-center gap-2 px-2 py-1.5 cursor-pointer rounded-sm transition-colors"
                            onClick={() => handleSelectAll(!isAllSelected)}
                        >
                            <Checkbox
                                checked={isAllSelected}
                                onCheckedChange={(checked) => handleSelectAll(!!checked)}
                                className="pointer-events-none"
                            />
                            <span className="text-sm text-stone-600">(Select All)</span>
                        </div>
                    </div>
                    <Separator className="bg-stone-100" />
                    <ScrollArea className="max-h-60 overflow-y-auto p-1">
                        {options.map((option) => (
                            <div
                                key={option}
                                className="flex items-center gap-2 px-2 py-2 cursor-pointer rounded-md transition-all group outline-none"
                                onClick={() => toggleOption(option)}
                                tabIndex={0}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" || e.key === " ") {
                                        e.preventDefault()
                                        toggleOption(option)
                                    }
                                }}
                            >
                                <Checkbox
                                    checked={value.includes(option)}
                                    onCheckedChange={() => toggleOption(option)}
                                    className="pointer-events-none data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                                />
                                <span className="text-sm text-stone-600">
                                    {option}
                                </span>
                            </div>
                        ))}
                    </ScrollArea>
                    <Separator className="bg-stone-100" />
                    <div className="flex divide-x divide-stone-100 border-t border-stone-100">
                        <Button
                            variant="ghost"
                            className="flex-1 rounded-none h-10 text-sm font-medium hover:bg-stone-50 text-stone-600"
                            onClick={() => onValueChange([])}
                        >
                            Clear
                        </Button>
                        <Button
                            variant="ghost"
                            className="flex-1 rounded-none h-10 text-sm font-medium hover:bg-stone-50 text-stone-600"
                            onClick={() => setOpen(false)}
                        >
                            Close
                        </Button>
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    )
}
