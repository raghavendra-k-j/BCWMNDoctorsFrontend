import { Root } from "@radix-ui/react-separator"
import { cn } from "@/ui/utils/cn"


function Separator({
  className,
  orientation = "horizontal",
  decorative = true,
  ...props
}: React.ComponentProps<typeof Root>) {
  return (
    <Root
      data-slot="separator"
      decorative={decorative}
      orientation={orientation}
      className={cn(
        `bg-border-default
        shrink-0 data-[orientation=horizontal]:h-px 
        data-[orientation=horizontal]:w-fulldata-[orientation=vertical]:h-full 
        data-[orientation=vertical]:w-px`,
        className
      )}
      {...props}
    />
  )
}

export { Separator }
