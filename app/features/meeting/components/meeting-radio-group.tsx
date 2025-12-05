import { cn } from "@/ui/utils/cn";
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import { Check } from "lucide-react";
import type { MediaDeviceInfo } from "../core/modals";

interface MeetingRadioGroupProps {
    devices: MediaDeviceInfo[];
    selectedDeviceId: string | null;
    onDeviceChange: (deviceId: string) => void;
    emptyMessage?: string;
    className?: string;
}

export function MeetingRadioGroup({
    devices,
    selectedDeviceId,
    onDeviceChange,
    emptyMessage = "No devices found",
    className,
}: MeetingRadioGroupProps) {
    if (devices.length === 0) {
        return (
            <div className="px-3 py-3 text-[13px] text-[var(--call-room-text-tertiary)]">
                {emptyMessage}
            </div>
        );
    }

    return (
        <RadioGroupPrimitive.Root
            value={selectedDeviceId ?? undefined}
            onValueChange={onDeviceChange}
            className={cn("pb-1", className)}
        >
            {devices.map((device) => (
                <MeetingRadioGroupItem
                    key={device.deviceId}
                    device={device}
                    isSelected={device.deviceId === selectedDeviceId}
                />
            ))}
        </RadioGroupPrimitive.Root>
    );
}

function MeetingRadioGroupItem({ device, isSelected }: { device: MediaDeviceInfo; isSelected: boolean }) {
    return (
        <label
            className={cn(
                "flex items-center gap-2.5 px-3 py-2 cursor-pointer",
                "transition-colors duration-100",
                isSelected
                    ? "bg-[var(--call-room-active)]"
                    : "hover:bg-[var(--call-room-hover)]"
            )}
        >
            <RadioGroupPrimitive.Item
                value={device.deviceId}
                className={cn(
                    "size-4 shrink-0 rounded-full border-2",
                    "transition-all duration-100",
                    "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500",
                    isSelected
                        ? "border-primary-500 bg-primary-500"
                        : "border-[var(--call-room-text-muted)]"
                )}
            >
                <RadioGroupPrimitive.Indicator className="flex items-center justify-center">
                    <Check className="size-2.5 text-white stroke-[3]" />
                </RadioGroupPrimitive.Indicator>
            </RadioGroupPrimitive.Item>
            <span className={cn(
                "text-[13px] truncate",
                isSelected
                    ? "text-[var(--call-room-text-primary)]"
                    : "text-[var(--call-room-text-secondary)]"
            )}>
                {device.label || `Device (${device.deviceId.slice(0, 8)}...)`}
            </span>
        </label>
    );
}
