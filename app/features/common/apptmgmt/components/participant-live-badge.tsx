import { useTranslation } from "react-i18next";
import { apptBaseNamespace } from "@/i18n/namespaces";

type PresenceLocation = "OFFLINE" | "IN_LOBBY" | "IN_CALL";

interface ParticipantLiveBadgeProps {
    presenceLocation: PresenceLocation | null;
}

/**
 * Small badge showing participant's presence status.
 * Displays:
 * - Green pulsing dot with "Live" when IN_CALL
 * - Nothing otherwise
 */
export function ParticipantLiveBadge({ presenceLocation }: ParticipantLiveBadgeProps) {
    const { t } = useTranslation(apptBaseNamespace);

    if (presenceLocation === "IN_CALL") {
        return (
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-medium">
                <span className="relative flex size-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full size-2 bg-emerald-500"></span>
                </span>
                Live
            </span>
        );
    }

    // Don't display anything for IN_LOBBY, OFFLINE or null
    return null;
}
