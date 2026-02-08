import type { TFunction } from "i18next";
import { type LucideIcon, Moon, Stethoscope, Sun, Sunrise, User } from "lucide-react";
import { useAdminHomePageContext } from "../store";

interface TimeGreeting {
    message: string;
    timeIcon: LucideIcon;
    roleIcon: LucideIcon;
}

function getTimeGreeting(t: TFunction, isDoctor: boolean): TimeGreeting {
    const hour = new Date().getHours();
    let message: string;
    let timeIcon: LucideIcon;

    if (hour >= 12 && hour < 17) {
        message = t("homePage.goodAfternoon");
        timeIcon = Sun;
    } else if (hour >= 17) {
        message = t("homePage.goodEvening");
        timeIcon = Moon;
    } else {
        message = t("homePage.goodMorning");
        timeIcon = Sunrise;
    }

    const roleIcon = isDoctor ? Stethoscope : User;

    return { message, timeIcon, roleIcon };
}

export function GreetingView() {
    const store = useAdminHomePageContext();
    const isDoctor = store.actor.sessionRole.type.isDoctor;
    const { message: greetingMessage, timeIcon, roleIcon } = getTimeGreeting(store.t, isDoctor);

    const TimeBgIcon = timeIcon;
    const RoleFgIcon = roleIcon;

    return (
        <div className="bg-gradient-to-r from-primary-600/90 to-primary-700/90 rounded-lg px-6 py-4 flex items-center gap-4 shadow-lg relative overflow-hidden">
            <div className="shrink-0 z-10">
                <RoleFgIcon className="size-12 text-white/90" />
            </div>
            <div className="flex-1 z-10">
                <h1 className="text-xl font-bold text-white/90">{greetingMessage}, <span className="font-black text-white">{store.userName}</span></h1>
                <p className="text-base text-white/70">{store.t("homePage.welcomeSubtitle")}</p>
            </div>
            <div className="absolute right-0 top-0 bottom-0 w-32 flex items-center justify-end opacity-10 pointer-events-none">
                <TimeBgIcon className="size-32 text-white" />
            </div>
        </div>
    );
}
