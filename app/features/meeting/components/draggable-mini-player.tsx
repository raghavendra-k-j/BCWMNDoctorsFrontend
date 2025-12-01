import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/components/tooltip";
import { cn } from "@/ui/utils/cn";
import { gsap } from "gsap";
import { Draggable } from "gsap/Draggable";
import { ArrowLeftRight } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import type { MeetingUser } from "../client/meeting-client";
import { MeetingUserVideo } from "./meeting-user-video";

// Register GSAP plugin
gsap.registerPlugin(Draggable);

export function DraggableMiniPlayer({
    user,
    onSwapViews,
    isSelfInMini
}: {
    user: MeetingUser;
    onSwapViews: () => void;
    isSelfInMini: boolean;
}) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [isDragging, setIsDragging] = useState(false);

    useEffect(() => {
        if (!containerRef.current) return;

        const element = containerRef.current;
        const parent = element.parentElement;
        if (!parent) return;

        // Responsive sizing based on screen width
        const getResponsiveSize = () => {
            const screenWidth = window.innerWidth;
            if (screenWidth < 640) { // Mobile (sm breakpoint)
                return { width: 120, height: 90, padding: 8 };
            } else if (screenWidth < 768) { // Small tablet (md breakpoint)
                return { width: 160, height: 120, padding: 12 };
            } else if (screenWidth < 1024) { // Tablet (lg breakpoint)
                return { width: 200, height: 150, padding: 12 };
            } else { // Desktop
                return { width: 280, height: 180, padding: 16 };
            }
        };

        const setupDraggable = () => {
            const { width: miniPlayerWidth, height: miniPlayerHeight, padding } = getResponsiveSize();
            const parentWidth = parent.clientWidth;
            const parentHeight = parent.clientHeight;

            // Set initial position (bottom-right with padding)
            gsap.set(element, {
                x: parentWidth - miniPlayerWidth - padding,
                y: parentHeight - miniPlayerHeight - padding
            });

            // Create GSAP Draggable instance with corner snapping
            const draggableInstance = Draggable.create(element, {
                type: "x,y",
                edgeResistance: 0.65,
                bounds: parent,
                inertia: true,
                onDragStart: () => setIsDragging(true),
                onDragEnd: function () {
                    setIsDragging(false);

                    // Snap to nearest corner after drag ends
                    const { width, height, padding: currentPadding } = getResponsiveSize();
                    const parentRect = parent.getBoundingClientRect();

                    const currentX = this.x;
                    const currentY = this.y;

                    // Define 4 corner positions
                    const corners = [
                        { x: currentPadding, y: currentPadding, name: 'top-left' },
                        { x: parentRect.width - width - currentPadding, y: currentPadding, name: 'top-right' },
                        { x: currentPadding, y: parentRect.height - height - currentPadding, name: 'bottom-left' },
                        { x: parentRect.width - width - currentPadding, y: parentRect.height - height - currentPadding, name: 'bottom-right' }
                    ];

                    // Find nearest corner
                    let nearestCorner = corners[0];
                    let minDistance = Infinity;

                    corners.forEach(corner => {
                        const distance = Math.sqrt(
                            Math.pow(currentX - corner.x, 2) +
                            Math.pow(currentY - corner.y, 2)
                        );
                        if (distance < minDistance) {
                            minDistance = distance;
                            nearestCorner = corner;
                        }
                    });

                    // Animate to nearest corner
                    gsap.to(element, {
                        x: nearestCorner.x,
                        y: nearestCorner.y,
                        duration: 0.3,
                        ease: "power2.out"
                    });
                }
            })[0];

            return draggableInstance;
        };

        let draggableInstance = setupDraggable();

        // Handle window resize
        const handleResize = () => {
            if (!parent) return;

            // Kill existing draggable
            if (draggableInstance) {
                draggableInstance.kill();
            }

            // Recreate with new size
            draggableInstance = setupDraggable();
        };

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
            if (draggableInstance) {
                draggableInstance.kill();
            }
        };
    }, []);

    return (
        <div
            ref={containerRef}
            className="absolute z-50 cursor-grab active:cursor-grabbing
                       w-[120px] h-[90px]
                       sm:w-[160px] sm:h-[120px]
                       md:w-[200px] md:h-[150px]
                       lg:w-[280px] lg:h-[180px]"
            style={{
                touchAction: 'none'
            }}
        >
            <div className={cn(
                "relative w-full h-full rounded-lg sm:rounded-xl overflow-hidden shadow-2xl ring-1 sm:ring-2 transition-all duration-200",
                isDragging ? "ring-white/60 shadow-3xl" : "ring-white/20 hover:ring-white/40"
            )}>
                <MeetingUserVideo
                    user={user}
                    className="w-full h-full"
                    hidePin={true}
                    isMiniPlayer={true}
                />

                {/* Drag indicator - hidden on mobile */}
                <div className="hidden sm:block absolute top-2 left-1/2 -translate-x-1/2 w-10 h-1 bg-white/30 rounded-full pointer-events-none" />

                {/* Swap button */}
                <Tooltip>
                    <TooltipTrigger asChild>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onSwapViews();
                            }}
                            className="absolute bottom-2 right-2 flex items-center justify-center size-7 sm:size-8 rounded-full backdrop-blur-md transition-all duration-200 border bg-black/40 text-white border-white/10 hover:bg-white hover:text-black hover:border-transparent hover:shadow-[0_0_10px_rgba(255,255,255,0.2)] z-10"
                        >
                            <ArrowLeftRight className="size-3 sm:size-4" />
                        </button>
                    </TooltipTrigger>
                    <TooltipContent className="z-[60]" sideOffset={5}>
                        {isSelfInMini ? "Show yourself in main view" : "Show remote in main view"}
                    </TooltipContent>
                </Tooltip>
            </div>
        </div>
    );
}
