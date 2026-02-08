import { CalendarCheck, CalendarX, CalendarClock, UserCheck } from "lucide-react";
import { useEffect } from "react";
import { useAdminHomePageContext } from "./store";
import { StatsCard } from "./stats-card";

export function DoctorApptSummary() {
    const store = useAdminHomePageContext();

    const isDoctor = store.actor.sessionRole.type.isDoctor;
    if (!isDoctor) {
        return null;
    }

    useEffect(() => {
        store.fetchTodayApptCounts();
    }, [store]);

    const counts = store.apptStatusCounts;

    if (!counts && !store.isLoadingApptCounts) {
        return null;
    }

    const totalConfirmed = (counts?.confirmed ?? 0) + (counts?.paymentPending ?? 0) + (counts?.reservationExpired ?? 0);
    const notCompleted = totalConfirmed - (counts?.completed ?? 0) - (counts?.cancelled ?? 0);

    const stats = [
        {
            title: "Total Confirmed",
            value: totalConfirmed,
            icon: CalendarCheck,
            variant: "default" as const,
        },
        {
            title: "Not Completed",
            value: notCompleted,
            icon: UserCheck,
            variant: "warning" as const,
        },
        {
            title: "Completed",
            value: counts?.completed ?? 0,
            icon: CalendarClock,
            variant: "success" as const,
        },
        {
            title: "Cancelled",
            value: counts?.cancelled ?? 0,
            icon: CalendarX,
            variant: "danger" as const,
        },
    ];

    return (
        <div className="space-y-4">
            <h2 className="text-lg font-semibold text-default">Today&apos;s Appointments Summary</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {stats.map((stat) => (
                    <StatsCard key={stat.title} {...stat} />
                ))}
            </div>
        </div>
    );
}
