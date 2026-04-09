import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/ui/utils/cn"
import { Loader } from "lucide-react"


const buttonVariants = cva(
  `inline-flex items-center justify-center gap-2 whitespace-nowrap
  rounded-[var(--button-radius)] text-sm font-medium
  shadow-[var(--button-shadow)]
  transition-all
  hover:cursor-pointer
  disabled:pointer-events-none
  disabled:opacity-50
  [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0
  outline-none
  focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1
  aria-invalid:ring-destructive/20 aria-invalid:border-destructive`,
  {
    variants: {
      variant: {
        "default": "bg-primary text-on-primary hover:bg-primary-700",
        "clear": "bg-neutral-200 text-neutral-700 hover:bg-neutral-300",
        "secondary": "bg-neutral-200/50 text-on-neutral-200/50 hover:bg-neutral-300/50",
        "primary-outlined": "border border-primary bg-surface text-primary hover:bg-primary-50",
        "primary-soft": "bg-primary/10 text-primary hover:bg-primary/20",
        "destructive": "bg-destructive text-on-destructive hover:bg-destructive-700 focus-visible:ring-destructive/20",
        "destructive-outline": "border border-destructive bg-surface text-destructive hover:bg-destructive-50 focus-visible:ring-destructive/20",
        "destructive-soft": "bg-destructive/5 text-destructive hover:bg-destructive/10",
        "success": "bg-success text-on-success hover:bg-success-700 focus-visible:ring-success/20",
        "success-soft": "bg-success/10 text-success hover:bg-success/20",
        "outline": "border border-neutral-300/70 bg-surface hover:bg-neutral-300 hover:text-strong",
        "ghost": "hover:bg-primary-50 hover:text-primary shadow-none hover:shadow-none",
        "link": "text-primary underline-offset-4 hover:underline shadow-none",
        "link-destructive": "text-destructive underline-offset-4 hover:underline shadow-none",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 rounded-[var(--button-radius)] gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-[var(--button-radius)] px-6 has-[>svg]:px-4",
        icon: "size-9",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
        link: "h-auto py-0 px-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    loading?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      type="button"
      className={cn(buttonVariants({ variant, size, className }))}
      disabled={loading || disabled}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {loading && <Loader className="animate-spin size-4" />}
          {children}
        </>
      )}
    </Comp>
  )
}

export { Button, buttonVariants }