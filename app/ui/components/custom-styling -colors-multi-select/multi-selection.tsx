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

export const MultiSelection = React.forwardRef<HTMLButtonElement, MultiSelectProps>(
    (
        {
            options,
            value = [],
            onValueChange,
            placeholder = "Select options...",
            className,
            maxDisplay = 2,
        },
        ref
    ) => {
        const [open, setOpen] = React.useState(false)
        const [pendingValue, setPendingValue] = React.useState<string[]>(value)

        React.useEffect(() => {
            if (open) {
                setPendingValue(value)
            }
        }, [open, value])

        const handleUnselect = (item: string) => {
            onValueChange(value.filter((i) => i !== item))
        }

        const handleSelectAll = (checked: boolean) => {
            if (checked) {
                setPendingValue([...options])
            } else {
                setPendingValue([])
            }
        }

        const toggleOption = (option: string) => {
            const newValue = pendingValue.includes(option)
                ? pendingValue.filter((v) => v !== option)
                : [...pendingValue, option]
            setPendingValue(newValue)
        }

        const isAllSelected = options.length > 0 && pendingValue.length === options.length

        return (
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <button
                        type="button"
                        ref={ref}
                        role="combobox"
                        aria-expanded={open}
                        className={cn(
                            `w-full flex items-center justify-between
                            rounded-(--input-radius)
                            border border-(--input-border-color)
                            bg-(--input-bg)
                            px-(--input-padding-x) py-[calc(var(--input-padding-y)-2px)]
                            [font-size:var(--input-font-size)] text-(--input-text-color)
                            shadow-(--input-shadow)
                            focus:outline-none
                            focus:ring-2
                            focus:ring-(--input-ring-color)
                            focus:ring-offset-(--input-ring-offset-color)
                            disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-(--input-bg-disabled) disabled:pointer-events-none
                            min-h-10 text-left font-normal h-auto transition-colors cursor-pointer`,
                            className
                        )}
                    >
                        <div className="flex flex-wrap gap-1 flex-1">
                            {value.length > 0 ? (
                                <>
                                    {value.slice(0, maxDisplay).map((item) => (
                                        <Badge key={item} variant="secondary" className="mr-1">
                                            {item}
                                            <button
                                                className="ml-1 ring-offset-background rounded-full outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 cursor-pointer"
                                                onKeyDown={(e) => {
                                                    if (e.key === "Enter") {
                                                        handleUnselect(item)
                                                    }
                                                }}
                                                onMouseDown={(e) => {
                                                    e.preventDefault()
                                                    e.stopPropagation()
                                                }}
                                                onClick={(e) => {
                                                    e.preventDefault()
                                                    e.stopPropagation()
                                                    handleUnselect(item)
                                                }}
                                            >
                                                <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                                            </button>
                                        </Badge>
                                    ))}
                                    {value.length > maxDisplay && (
                                        <Badge variant="secondary" className="mr-1">
                                            +{value.length - maxDisplay} more
                                        </Badge>
                                    )}
                                </>
                            ) : (
                                <span className="text-(--input-placeholder-color) font-normal [font-size:var(--input-font-size)]">{placeholder}</span>
                            )}
                        </div>
                        {value.length > 0 && (
                            <button
                                className="ml-2 cursor-pointer"
                                onMouseDown={(e) => {
                                    e.preventDefault()
                                    e.stopPropagation()
                                }}
                                onClick={(e) => {
                                    e.preventDefault()
                                    e.stopPropagation()
                                    onValueChange([])
                                }}
                            >
                                <X className="h-4 w-4 shrink-0 opacity-50" />
                            </button>
                        )}
                        <ChevronDown className="h-4 w-4 shrink-0 opacity-50 ml-2" />
                    </button>
                </PopoverTrigger>
                <PopoverContent className="w-[240px] p-0" align="start" side="bottom">
                    <div className="p-2">
                        <div
                            className="flex items-center gap-2 px-2 py-1.5 cursor-pointer rounded-sm hover:bg-accent"
                            onClick={() => handleSelectAll(!isAllSelected)}
                        >
                            <Checkbox
                                checked={isAllSelected}
                                onCheckedChange={(checked) => handleSelectAll(!!checked)}
                                className="pointer-events-none"
                            />
                            <span className="text-sm">(Select All)</span>
                        </div>
                    </div>
                    <Separator />
                    <ScrollArea className="h-[200px]">
                        <div className="p-2">
                            {options.map((option) => {
                                const isSelected = pendingValue.includes(option);
                                return (
                                    <div
                                        key={option}
                                        className={cn(
                                            "flex items-center gap-2 px-2 py-1.5 cursor-pointer rounded-sm hover:bg-accent transition-colors",
                                            isSelected && "bg-accent/50"
                                        )}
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
                                            checked={isSelected}
                                            onCheckedChange={() => toggleOption(option)}
                                            className="pointer-events-none"
                                        />
                                        <span className={cn(
                                            "text-sm flex-1",
                                            isSelected && "font-medium"
                                        )}>
                                            {option}
                                        </span>
                                        {isSelected && (
                                            <Check className="h-4 w-4 text-primary" />
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </ScrollArea>
                    <Separator />
                    <div className="p-2 flex gap-2">
                        <Button
                            variant="ghost"
                            size="sm"
                            className="flex-1 px-2"
                            onClick={() => {
                                setPendingValue([])
                                onValueChange([])
                            }}
                        >
                            Clear
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="flex-1 px-2 text-muted-foreground"
                            onClick={() => setOpen(false)}
                        >
                            Close
                        </Button>
                        <Button
                            variant="default"
                            size="sm"
                            className="flex-1 px-2"
                            onClick={() => {
                                onValueChange(pendingValue)
                                setOpen(false)
                            }}
                        >
                            OK
                        </Button>
                    </div>
                </PopoverContent>
            </Popover>
        )
    }
)