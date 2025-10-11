"use client"

import * as React from "react"

import { Drawer, DrawerContent } from "@/ui/components/drawer"
import { cn } from "@/ui/utils/cn"
import { Slot } from "@radix-ui/react-slot"

type DrawerRootProps = React.ComponentProps<typeof Drawer>
type DrawerContentProps = React.ComponentProps<typeof DrawerContent>
type DrawerDirection = Extract<NonNullable<DrawerRootProps["direction"]>, "left" | "right">
type DrawerRootBaseProps = Omit<
    DrawerRootProps,
    "open" | "onOpenChange" | "direction" | "children" | "snapPoints" | "fadeFromIndex"
>
type CSSPropertiesWithVars = React.CSSProperties & Record<`--${string}`, string | number>
type DrawerSnapPoints = NonNullable<DrawerRootProps["snapPoints"]>

export type SidenavLayoutSlotProps = {
    branding?: React.HTMLAttributes<HTMLDivElement>
    start?: React.HTMLAttributes<HTMLDivElement>
    end?: React.HTMLAttributes<HTMLDivElement>
}

export type SidenavLayoutContextValue = {
    isMobileOpen: boolean
    openMobile: () => void
    closeMobile: () => void
    toggleMobile: () => void
    drawerPlacement: DrawerDirection
}

export interface SidenavLayoutProps extends React.ComponentPropsWithoutRef<"div"> {
    children: React.ReactNode
    brandingComponent?: React.ReactNode
    start?: React.ReactNode
    end?: React.ReactNode
    slotProps?: SidenavLayoutSlotProps
    sidebarProps?: React.ComponentPropsWithoutRef<"aside">
    contentProps?: React.HTMLAttributes<HTMLDivElement>
    mainProps?: React.ComponentPropsWithoutRef<"main">
    drawerPlacement?: DrawerDirection
    desktopBreakpoint?: number
    sidebarWidth?: string
    mobileOpen?: boolean
    defaultMobileOpen?: boolean
    onMobileOpenChange?: (open: boolean) => void
    drawerSnapPoints?: DrawerSnapPoints
    drawerProps?: DrawerRootBaseProps
    drawerContentProps?: Omit<DrawerContentProps, "children">
}

type SidebarPanelProps = {
    brandingComponent?: React.ReactNode
    start?: React.ReactNode
    end?: React.ReactNode
    slotProps?: SidenavLayoutSlotProps
}

const SidenavLayoutContext = React.createContext<SidenavLayoutContextValue | null>(null)

const DEFAULT_BREAKPOINT = 1024
const DEFAULT_SIDEBAR_WIDTH = "18rem"

function SidenavSidebarPanel({
    brandingComponent,
    start,
    end,
    slotProps,
}: SidebarPanelProps) {
    const brandingSlot = slotProps?.branding
    const startSlot = slotProps?.start
    const endSlot = slotProps?.end

    const { className: brandingClassName, ...brandingRest } = brandingSlot ?? {}
    const { className: startClassName, ...startRest } = startSlot ?? {}
    const { className: endClassName, ...endRest } = endSlot ?? {}

    return (
        <div
            data-slot="sidenav-sidebar-content"
            className="flex h-full min-h-0 flex-col"
        >
            {brandingComponent ? (
                <div
                    data-slot="sidenav-branding"
                    className={cn(
                        "sidenav-layout__branding flex items-center gap-2 border-b border-default px-4 py-4",
                        brandingClassName
                    )}
                    {...brandingRest}
                >
                    {brandingComponent}
                </div>
            ) : null}

            {start ? (
                <div
                    data-slot="sidenav-start"
                    className={cn(
                        "sidenav-layout__start flex-1 overflow-y-auto px-4 py-4",
                        startClassName
                    )}
                    {...startRest}
                >
                    {start}
                </div>
            ) : (
                <div className="flex-1" />
            )}

            {end ? (
                <div
                    data-slot="sidenav-end"
                    className={cn(
                        "sidenav-layout__end mt-auto border-t border-default px-4 py-4",
                        endClassName
                    )}
                    {...endRest}
                >
                    {end}
                </div>
            ) : null}
        </div>
    )
}

export function useSidenavLayout(): SidenavLayoutContextValue {
    const context = React.useContext(SidenavLayoutContext)
    if (!context) {
        throw new Error("useSidenavLayout must be used within a <SidenavLayout />")
    }
    return context
}

export function SidenavLayout({
    children,
    brandingComponent,
    start,
    end,
    slotProps,
    sidebarProps,
    contentProps,
    mainProps,
    drawerPlacement = "left",
    desktopBreakpoint = DEFAULT_BREAKPOINT,
    sidebarWidth = DEFAULT_SIDEBAR_WIDTH,
    mobileOpen,
    defaultMobileOpen = false,
    onMobileOpenChange,
    drawerSnapPoints,
    drawerProps,
    drawerContentProps,
    className,
    style,
    ...rest
}: SidenavLayoutProps) {
    const [internalOpen, setInternalOpen] = React.useState(defaultMobileOpen)
    const isControlled = typeof mobileOpen === "boolean"
    const open = isControlled ? mobileOpen : internalOpen

    const handleOpenChange = React.useCallback(
        (next: boolean) => {
            if (!isControlled) {
                setInternalOpen(next)
            }
            onMobileOpenChange?.(next)
        },
        [isControlled, onMobileOpenChange]
    )

    const openMobile = React.useCallback(() => handleOpenChange(true), [handleOpenChange])
    const closeMobile = React.useCallback(() => handleOpenChange(false), [handleOpenChange])
    const toggleMobile = React.useCallback(() => handleOpenChange(!open), [handleOpenChange, open])

    // Close the mobile drawer when transitioning into the desktop breakpoint.
    React.useEffect(() => {
        if (typeof window === "undefined") {
            return
        }

        const mediaQuery = window.matchMedia(`(min-width: ${desktopBreakpoint}px)`)

        if (mediaQuery.matches && open) {
            closeMobile()
        }

        const handleChange = (event: MediaQueryListEvent) => {
            if (event.matches) {
                closeMobile()
            }
        }

        if (typeof mediaQuery.addEventListener === "function") {
            mediaQuery.addEventListener("change", handleChange)
            return () => mediaQuery.removeEventListener("change", handleChange)
        }

        mediaQuery.addListener(handleChange)
        return () => mediaQuery.removeListener(handleChange)
    }, [desktopBreakpoint, closeMobile, open])

    const contextValue = React.useMemo<SidenavLayoutContextValue>(
        () => ({
            isMobileOpen: open,
            openMobile,
            closeMobile,
            toggleMobile,
            drawerPlacement,
        }),
        [open, openMobile, closeMobile, toggleMobile, drawerPlacement]
    )

    const { className: sidebarClassName, style: sidebarStyle, ...restSidebarProps } =
        sidebarProps ?? {}
    const { className: contentClassName, style: contentStyle, ...restContentProps } =
        contentProps ?? {}
    const { className: mainClassName, style: mainStyle, ...restMainProps } = mainProps ?? {}
    const {
        className: drawerContentClassName,
        style: drawerContentStyle,
        ...restDrawerContentProps
    } = drawerContentProps ?? {}

    const mergedStyle: CSSPropertiesWithVars = {
        minHeight: "100dvh",
        "--sidenav-sidebar-width": sidebarWidth,
        ...((style ?? {}) as CSSPropertiesWithVars),
    }

    const mergedSidebarStyle: React.CSSProperties = {
        width: "var(--sidenav-sidebar-width)",
        ...sidebarStyle,
    }

    const mergedDrawerContentStyle: React.CSSProperties = {
        width: "min(90vw, var(--sidenav-sidebar-width))",
        maxWidth: "var(--sidenav-sidebar-width)",
        ...drawerContentStyle,
    }

    return (
        <SidenavLayoutContext.Provider value={contextValue}>
            <div
                data-slot="sidenav-layout"
                className={cn("sidenav-layout flex min-h-screen w-full bg-background", className)}
                style={mergedStyle}
                {...rest}
            >
                <aside
                    data-slot="sidenav-sidebar"
                    className={cn(
                        "sidenav-layout__sidebar hidden border-r border-default bg-surface lg:flex lg:flex-col",
                        sidebarClassName
                    )}
                    style={mergedSidebarStyle}
                    {...restSidebarProps}
                >
                    <SidenavSidebarPanel
                        brandingComponent={brandingComponent}
                        start={start}
                        end={end}
                        slotProps={slotProps}
                    />
                </aside>

                <div
                    data-slot="sidenav-content"
                    className={cn(
                        "sidenav-layout__content flex min-h-full flex-1 flex-col",
                        contentClassName
                    )}
                    style={contentStyle}
                    {...restContentProps}
                >
                    <main
                        data-slot="sidenav-main"
                        className={cn(
                            "sidenav-layout__main flex-1 min-h-0",
                            mainClassName
                        )}
                        style={mainStyle}
                        {...restMainProps}
                    >
                        {children}
                    </main>
                </div>

                <Drawer
                    open={open}
                    onOpenChange={handleOpenChange}
                    direction={drawerPlacement}
                    {...(drawerProps ?? {})}
                    snapPoints={
                        drawerSnapPoints && drawerSnapPoints.length > 0
                            ? drawerSnapPoints
                            : undefined
                    }
                >
                    <DrawerContent
                        className={cn(
                            "sidenav-layout__drawer-content lg:hidden",
                            "flex h-full max-h-dvh flex-col overflow-hidden bg-surface p-0",
                            drawerContentClassName
                        )}
                        style={mergedDrawerContentStyle}
                        {...restDrawerContentProps}
                    >
                        <SidenavSidebarPanel
                            brandingComponent={brandingComponent}
                            start={start}
                            end={end}
                            slotProps={slotProps}
                        />
                    </DrawerContent>
                </Drawer>
            </div>
        </SidenavLayoutContext.Provider>
    )
}

type TriggerBaseProps = {
    asChild?: boolean
}

type TriggerProps = TriggerBaseProps & React.ComponentPropsWithoutRef<"button">

const SidenavLayoutTrigger = React.forwardRef<HTMLButtonElement, TriggerProps>(
    ({ asChild = false, onClick, ...props }, ref) => {
        const { toggleMobile } = useSidenavLayout()
        const Component = asChild ? Slot : "button"

        return (
            <Component
                ref={ref}
                data-slot="sidenav-trigger"
                type={asChild ? undefined : "button"}
                onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
                    onClick?.(event)
                    if (!event.defaultPrevented) {
                        toggleMobile()
                    }
                }}
                {...props}
            />
        )
    }
)
SidenavLayoutTrigger.displayName = "SidenavLayoutTrigger"

const SidenavLayoutClose = React.forwardRef<HTMLButtonElement, TriggerProps>(
    ({ asChild = false, onClick, ...props }, ref) => {
        const { closeMobile } = useSidenavLayout()
        const Component = asChild ? Slot : "button"

        return (
            <Component
                ref={ref}
                data-slot="sidenav-close"
                type={asChild ? undefined : "button"}
                onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
                    onClick?.(event)
                    if (!event.defaultPrevented) {
                        closeMobile()
                    }
                }}
                {...props}
            />
        )
    }
)
SidenavLayoutClose.displayName = "SidenavLayoutClose"

export { SidenavLayoutTrigger, SidenavLayoutClose }
