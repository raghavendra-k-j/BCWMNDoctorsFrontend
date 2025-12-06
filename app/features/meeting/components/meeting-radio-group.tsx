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
            <div className="px-4 py-4 text-sm text-white/50 text-center">
                {emptyMessage}
            </div>
        );
    }

    return (
        <RadioGroupPrimitive.Root
            value={selectedDeviceId ?? undefined}
            onValueChange={onDeviceChange}
            className={className}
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
                "flex items-center gap-3 px-4 py-3 cursor-pointer",
                "transition-colors duration-150",
                isSelected
                    ? "bg-white/10"
                    : "hover:bg-white/5"
            )}
        >
            <RadioGroupPrimitive.Item
                value={device.deviceId}
                className={cn(
                    "size-5 shrink-0 rounded-full border-2",
                    "transition-all duration-150",
                    "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 focus-visible:ring-offset-black",
                    isSelected
                        ? "border-primary-500 bg-primary-500"
                        : "border-white/30"
                )}
            >
                <RadioGroupPrimitive.Indicator className="flex items-center justify-center">
                    <Check className="size-3 text-white stroke-[3]" />
                </RadioGroupPrimitive.Indicator>
            </RadioGroupPrimitive.Item>
            <span className={cn(
                "text-sm truncate",
                isSelected
                    ? "text-white font-medium"
                    : "text-white/70"
            )}>
                {device.label || `Device (${device.deviceId.slice(0, 8)}...)`}
            </span>
        </label>
    );
}
