"use client"

import * as React from "react"
import { useDateSegment } from "@react-aria/datepicker"
import type { DateFieldState } from "@react-stately/datepicker"
import type { DateSegment } from "@react-stately/datepicker"
import { cn } from "@/ui/utils/cn"

// ─── Single segment (e.g. MM, DD, YYYY, HH, AM) ─────────────────────────────

export function Segment({
  segment,
  state,
}: {
  segment: DateSegment
  state: DateFieldState
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const { segmentProps } = useDateSegment(segment, state, ref)

  if (segment.type === "literal") {
    return (
      <span className="text-tertiary px-[1px] select-none">{segment.text}</span>
    )
  }

  return (
    <div
      {...segmentProps}
      ref={ref}
      className={cn(
        "rounded px-[2px] py-[1px] text-sm tabular-nums outline-none",
        "focus:bg-primary-100 focus:text-primary-700",
        segment.isPlaceholder ? "text-tertiary" : "text-default",
        "text-center"
      )}
      style={{ minWidth: `${Math.max(segment.maxValue?.toString().length ?? 2, 2)}ch` }}
    >
      {segment.isPlaceholder
        ? segment.placeholder
        : (segment.type === "month" || segment.type === "day" || segment.type === "hour" || segment.type === "minute")
          ? segment.text.padStart(2, "0")
          : segment.text}
    </div>
  )
}
