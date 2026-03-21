import { MedicalHistorySection } from "./medical-history";
import { User, Users, Scissors, ShieldAlert, History } from "lucide-react";
import { cn } from "@/ui/utils/cn";

export const GynaeMedicalHistoryOverview = ({ renderMode = "card" }: { renderMode?: "card" | "flat" | "accordion" }) => {
    return (
        <div className={cn("flex flex-col", renderMode === "card" ? "gap-6" : "gap-0")}>
            <MedicalHistorySection
                title="Past Medical History"
                backendKeys={["Gynae-Past-Medical-History"]}
                renderMode={renderMode}
                icon={History}
                headerBg="bg-blue-50/30"
                headerFg="text-blue-900"
            />
            <MedicalHistorySection
                title="Personal History"
                backendKeys={["Gynae-Personal-history", "Gynae-Peronal-history"]}
                renderMode={renderMode}
                icon={User}
                headerBg="bg-orange-50/30"
                headerFg="text-orange-900"
            />
            <MedicalHistorySection
                title="Family History"
                backendKeys={["Gynae-Family-History", "Gynae-Family-history"]}
                renderMode={renderMode}
                icon={Users}
                headerBg="bg-emerald-50/30"
                headerFg="text-emerald-900"
            />
            <MedicalHistorySection
                title="Surgical History"
                backendKeys={["Gynae-Surgical-History", "Gynae-Surgical-history"]}
                renderMode={renderMode}
                icon={Scissors}
                headerBg="bg-purple-50/30"
                headerFg="text-purple-900"
            />
            <MedicalHistorySection
                title="Drug Allergies"
                backendKeys={["Gynae-Drug-Allergies"]}
                renderMode={renderMode}
                icon={ShieldAlert}
                headerBg="bg-rose-50/30"
                headerFg="text-rose-900"
            />
        </div>
    );
};
