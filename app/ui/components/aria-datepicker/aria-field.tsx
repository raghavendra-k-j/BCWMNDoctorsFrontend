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
  const [focused, setFocused] = React.useState(false)

  if (segment.type === "literal") {
    return (
      <span className="text-tertiary px-[1px] select-none">{segment.text}</span>
    )
  }

  return (
    <div
      {...segmentProps}
      ref={ref}
      onFocus={(e) => { segmentProps.onFocus?.(e); setFocused(true) }}
      onBlur={(e) => { segmentProps.onBlur?.(e); setFocused(false) }}
      className={cn(
        "relative rounded px-[2px] py-[1px] text-sm tabular-nums outline-none cursor-text",
        "focus:bg-primary/10 focus:text-primary",
        segment.isPlaceholder ? "text-tertiary" : "text-default",
        "text-center"
      )}
      style={{ minWidth: `${Math.max(segment.maxValue?.toString().length ?? 2, 2)}ch` }}
    >
      {segment.isPlaceholder ? segment.placeholder : segment.text}
      {focused && (
        <span
          aria-hidden
          className="animate-[blink_1s_step-end_infinite] select-none text-primary"
        >|</span>
      )}
    </div>
  )
}
