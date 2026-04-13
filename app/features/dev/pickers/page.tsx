import * as React from "react"
import { DatePicker } from "@/ui/components/date-picker"
import { AriaDatePicker } from "@/ui/components/aria-datepicker/aria-date-picker"
import { AriaTimePicker } from "@/ui/components/aria-datepicker/aria-time-picker"
import { AriaDateTimePicker } from "@/ui/components/aria-datepicker/aria-date-time-picker"
import { AriaDateRangePicker } from "@/ui/components/aria-datepicker/aria-date-range-picker"
import { AriaDateTimeRangePicker } from "@/ui/components/aria-datepicker/aria-date-time-range-picker"

function Section({ title, description, children }: {
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <div className="rounded-xl border border-(--color-border-default) bg-surface p-6 shadow-sm">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-default">{title}</h2>
        <p className="mt-0.5 text-sm text-secondary">{description}</p>
      </div>
      {children}
    </div>
  )
}

function IsoDisplay({ label, value }: { label: string; value: string }) {
  if (!value) return null
  return (
    <div className="mt-3 rounded-md bg-neutral-50 px-3 py-2 text-xs font-mono text-secondary border border-(--color-border-secondary)">
      <span className="text-tertiary mr-2">{label}:</span>
      {value}
    </div>
  )
}

export default function PickersDemoPage() {
  const [basicDate, setBasicDate] = React.useState<Date | undefined>(undefined)
  const [date, setDate] = React.useState<Date | null>(null)
  const [time, setTime] = React.useState<{ hours: number; minutes: number } | null>(null)
  const [dateTime, setDateTime] = React.useState<Date | null>(null)
  const [dateRange, setDateRange] = React.useState<{ from: Date; to: Date } | null>(null)
  const [dateTimeRange, setDateTimeRange] = React.useState<{ from: Date; to: Date } | null>(null)

  return (
    <div className="h-full overflow-y-auto bg-background px-4 py-10 md:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-default">Date & Time Pickers</h1>
          <p className="mt-1 text-sm text-secondary">
            Powered by <strong>react-aria</strong> — type directly into each segment (MM / DD / YYYY) or click the icon to pick from the calendar.
          </p>
        </div>

        <div className="space-y-5">

          {/* 0 — Basic DatePicker (min / max) */}
          <Section
            title="0. DatePicker — min / max"
            description="Only dates within ±7 days from today are selectable. Dates outside the range are greyed out and unclickable."
          >
            <DatePicker
              date={basicDate}
              onDateChange={setBasicDate}
              min={new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)}
              max={new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)}
            />
            <IsoDisplay label="selected" value={basicDate ? basicDate.toISOString().split("T")[0] : ""} />
          </Section>

          {/* 1 — Date Picker */}
          <Section
            title="1. Date Picker"
            description='Type directly: click MM → type "03", auto-jumps to DD → type "30", auto-jumps to YYYY → type "2000". Or click 📅 to pick from calendar.'
          >
            <AriaDatePicker value={date} onChange={setDate} />
            <IsoDisplay label="ISO" value={date ? date.toISOString().split("T")[0] : ""} />
          </Section>

          {/* 2 — Time Picker */}
          <Section
            title="2. Time Picker"
            description="Click the hour segment → type a number. Tab to move to minutes. Tab again for AM/PM. Fully keyboard driven."
          >
            <div className="flex flex-wrap gap-6">
              <div>
                <p className="mb-2 text-xs font-medium text-secondary">12-hour (default)</p>
                <AriaTimePicker value={time} onChange={setTime} use12Hour />
              </div>
              <div>
                <p className="mb-2 text-xs font-medium text-secondary">24-hour</p>
                <AriaTimePicker value={time} onChange={setTime} use12Hour={false} />
              </div>
            </div>
            <IsoDisplay
              label="Value"
              value={time ? `${time.hours.toString().padStart(2, "0")}:${time.minutes.toString().padStart(2, "0")}:00` : ""}
            />
          </Section>

          {/* 3 — Date & Time Picker */}
          <Section
            title="3. Date & Time Picker"
            description="All segments in one input. Type the date and time directly, or click 🗓 to open calendar + time picker."
          >
            <AriaDateTimePicker value={dateTime} onChange={setDateTime} />
            <IsoDisplay label="ISO" value={dateTime ? dateTime.toISOString() : ""} />
          </Section>

          {/* 4 — Date Range Picker */}
          <Section
            title="4. Date Range Picker"
            description="Two segment fields (start – end). Type into each, or click 📅 to pick from a 2-month calendar. Auto-closes on second date selection."
          >
            <AriaDateRangePicker value={dateRange} onChange={setDateRange} />
            <IsoDisplay label="from" value={dateRange ? dateRange.from.toISOString().split("T")[0] : ""} />
            <IsoDisplay label="to  " value={dateRange ? dateRange.to.toISOString().split("T")[0] : ""} />
          </Section>

          {/* 5 — Date & Time Range Picker */}
          <Section
            title="5. Date & Time Range Picker"
            description="Two full date+time segment inputs. Click 🗓 to pick range on calendar then set start/end times."
          >
            <AriaDateTimeRangePicker value={dateTimeRange} onChange={setDateTimeRange} />
            <IsoDisplay label="from" value={dateTimeRange ? dateTimeRange.from.toISOString() : ""} />
            <IsoDisplay label="to  " value={dateTimeRange ? dateTimeRange.to.toISOString() : ""} />
          </Section>

        </div>
      </div>
    </div>
  )
}
