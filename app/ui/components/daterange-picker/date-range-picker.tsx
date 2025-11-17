import { useState, type ReactNode } from "react"
import { cn } from "../../utils/cn"
import { DateInput } from "../date-input"
import { InputGroup, InputGroupInput } from "../input-group"
import { Popover, PopoverContent, PopoverTrigger } from "../popover"
import { Button } from "../button"

export interface DateRange {
    startDate: Date
    endDate: Date
}

export interface DateRangePickerProps {
    selectedRange: DateRange | null
    onRangeSelected: (range: DateRange | null) => void
    trigger: ReactNode
    showTime?: boolean
    heading?: string
}

export function DateRangePicker({
    selectedRange,
    onRangeSelected,
    trigger,
    showTime = false,
    heading = "Select Date Range",
}: DateRangePickerProps) {
    const [isOpen, setIsOpen] = useState(false)
    const [startDate, setStartDate] = useState<Date | null>(selectedRange?.startDate || null)
    const [endDate, setEndDate] = useState<Date | null>(selectedRange?.endDate || null)

    const handleApply = () => {
        if (startDate && endDate) {
            // Swap if start is after end
            if (startDate <= endDate) {
                onRangeSelected({ startDate, endDate })
            } else {
                onRangeSelected({ startDate: endDate, endDate: startDate })
            }
            setIsOpen(false)
        }
    }

    const handleCancel = () => {
        setStartDate(selectedRange?.startDate || null)
        setEndDate(selectedRange?.endDate || null)
        setIsOpen(false)
    }

    const handleToday = () => {
        const now = new Date()
        const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0)
        const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59)
        setStartDate(start)
        setEndDate(end)
    }

    const handleOpenChange = (open: boolean) => {
        if (open) {
            setStartDate(selectedRange?.startDate || null)
            setEndDate(selectedRange?.endDate || null)
        }
        setIsOpen(open)
    }

    return (
        <Popover open={isOpen} onOpenChange={handleOpenChange}>
            <PopoverTrigger asChild>{trigger}</PopoverTrigger>
            <PopoverContent className="p-0 w-fit">
                {/* Header */}
                <div className="px-4 py-3 border-b border-neutral-200">
                    <div className="text-sm font-medium text-default">{heading}</div>
                </div>

                {/* Date Inputs */}
                <div className="p-4 space-y-3">
                    <div>
                        <label className="text-sm font-medium text-default block mb-1.5">
                            Start Date {showTime && "& Time"}
                        </label>
                        <div className="flex gap-2">
                            <DateInput
                                value={startDate}
                                onDateChange={(date) => {
                                    if (date && startDate && showTime) {
                                        date.setHours(startDate.getHours());
                                        date.setMinutes(startDate.getMinutes());
                                    }
                                    setStartDate(date);
                                }}
                                className="flex-1"
                            />
                            {showTime && (
                                <InputGroup className="w-28">
                                    <InputGroupInput
                                        type="time"
                                        value={startDate ? formatTimeForInput(startDate) : ""}
                                        onChange={(e) => {
                                            if (startDate && e.target.value) {
                                                const [hours, minutes] = e.target.value.split(":");
                                                const newDate = new Date(startDate);
                                                newDate.setHours(parseInt(hours));
                                                newDate.setMinutes(parseInt(minutes));
                                                setStartDate(newDate);
                                            }
                                        }}
                                    />
                                </InputGroup>
                            )}
                        </div>
                    </div>

                    <div>
                        <label className="text-sm font-medium text-default block mb-1.5">
                            End Date {showTime && "& Time"}
                        </label>
                        <div className="flex gap-2">
                            <DateInput
                                value={endDate}
                                onDateChange={(date) => {
                                    if (date && endDate && showTime) {
                                        date.setHours(endDate.getHours());
                                        date.setMinutes(endDate.getMinutes());
                                    }
                                    setEndDate(date);
                                }}
                                className="flex-1"
                            />
                            {showTime && (
                                <InputGroup className="w-28">
                                    <InputGroupInput
                                        type="time"
                                        value={endDate ? formatTimeForInput(endDate) : ""}
                                        onChange={(e) => {
                                            if (endDate && e.target.value) {
                                                const [hours, minutes] = e.target.value.split(":");
                                                const newDate = new Date(endDate);
                                                newDate.setHours(parseInt(hours));
                                                newDate.setMinutes(parseInt(minutes));
                                                setEndDate(newDate);
                                            }
                                        }}
                                    />
                                </InputGroup>
                            )}
                        </div>
                    </div>
                </div>

                {/* Footer Buttons */}
                <div className="flex justify-between px-4 py-3 border-t border-neutral-200">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleToday}
                    >
                        Today
                    </Button>
                    <div className="flex gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleCancel}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            variant="default"
                            size="sm"
                            onClick={handleApply}
                            disabled={!startDate || !endDate}
                        >
                            Apply
                        </Button>
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    )
}

// Helper functions
function formatTimeForInput(date: Date): string {
    const hours = String(date.getHours()).padStart(2, "0")
    const minutes = String(date.getMinutes()).padStart(2, "0")
    return `${hours}:${minutes}`
}

// Built-in trigger component for displaying the selected date range
export function DateRangeTrigger({ range, showTime, placeholder = "Select date range" }: { range: DateRange | null; showTime: boolean; placeholder?: string }) {
    if (!range) return <span>{placeholder}</span>

    const start = range.startDate
    const end = range.endDate
    const sameDate = start.toDateString() === end.toDateString()

    if (sameDate) {
        const dateStr = start.toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        })
        return (
            <div className="text-left">
                <div>On {dateStr}</div>
                {showTime && (
                    <div className="text-sm text-muted-foreground">
                        Start: {start.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })} - End: {end.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                    </div>
                )}
            </div>
        )
    } else {
        return (
            <div className="text-left">
                <div>Started: {start.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</div>
                <div>Ended: {end.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</div>
                {showTime && (
                    <div className="text-sm text-muted-foreground">
                        Start time: {start.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })} - End time: {end.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                    </div>
                )}
            </div>
        )
    }
}

// Utility function to format date range for display
export function formatDateRange(range: DateRange | null, showTime: boolean = false): string {
    if (!range) return ""

    const start = range.startDate
    const end = range.endDate
    const sameDate = start.toDateString() === end.toDateString()

    if (sameDate) {
        const dateStr = start.toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        })
        if (showTime) {
            const startTime = start.toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
            })
            const endTime = end.toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
            })
            return `${dateStr} ${startTime} - ${endTime}`
        } else {
            return dateStr
        }
    } else {
        const options: Intl.DateTimeFormatOptions = {
            year: "numeric",
            month: "short",
            day: "numeric",
        }
        if (showTime) {
            options.hour = "2-digit"
            options.minute = "2-digit"
        }
        const startStr = start.toLocaleDateString("en-US", options)
        const endStr = end.toLocaleDateString("en-US", options)
        return `${startStr} - ${endStr}`
    }
}
