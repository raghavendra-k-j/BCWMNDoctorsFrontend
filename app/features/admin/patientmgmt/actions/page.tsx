import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { DetailPanelCard } from "@/features/shared/components/card/detail-panel-card";
import { patientManagementNamespace } from "@/i18n/namespaces";
import { infoToast } from "@/ui/components/toast";
import { cn } from "@/ui/utils/cn";
import {
    Baby,
    Ban,
    BedDouble,
    Hospital,
    Stethoscope,
    Users,
    type LucideIcon
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { toast } from "sonner";

type ActionItem = {
    labelKey: string;
    icon?: LucideIcon;
    imageUrl?: string;
    to?: string;
    colorClass: string;
};

const actions: ActionItem[] = [
    {
        labelKey: "patientActions.opdGynae",
        icon: Stethoscope,
        colorClass: "text-purple-600 bg-purple-50 group-hover:bg-purple-100"
    },
    {
        labelKey: "patientActions.anc",
        icon: Baby,
        colorClass: "text-emerald-600 bg-emerald-50 group-hover:bg-emerald-100"
    },
    {
        labelKey: "patientActions.delivery",
        icon: Hospital,
        colorClass: "text-blue-600 bg-blue-50 group-hover:bg-blue-100"
    },
    {
        labelKey: "patientActions.terminate",
        icon: Ban,
        colorClass: "text-rose-600 bg-rose-50 group-hover:bg-rose-100"
    },
    {
        labelKey: "patientActions.pnc",
        icon: Users,
        colorClass: "text-pink-600 bg-pink-50 group-hover:bg-pink-100"
    },
    {
        labelKey: "patientActions.inPatient",
        icon: BedDouble,
        colorClass: "text-cyan-600 bg-cyan-50 group-hover:bg-cyan-100"
    }
];

export default function PatientActionsPage() {
    const { t } = useTranslation(patientManagementNamespace);

    return (
        <AdminScrollableContainer>
            <div className="p-6">
                <div className="mb-6">
                    <h2 className="text-lg-p font-semibold text-strong">{t("patientActionsPage.title")}</h2>
                    <p className="text-sm text-secondary">{t("patientActionsPage.subtitle")}</p>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {actions.map((action, index) => (
                        <ActionCard key={index} action={action} t={t} />
                    ))}
                </div>
            </div>
        </AdminScrollableContainer>
    );
}

function ActionCard({ action, t }: { action: ActionItem, t: ReturnType<typeof useTranslation>['t'] }) {
    const Icon = action.icon;
    
    const handleNotImplementedClick = () => {
        infoToast("This feature is coming soon!");
    };

    const cardContent = (
        <DetailPanelCard className={cn(
            "h-full p-3 transition-all duration-200",
            "hover:shadow-md hover:border-primary-300 hover:-translate-y-0.5"
        )}>
            <div className="flex items-center gap-3">
                <div className={cn(
                    "p-2 rounded-lg transition-colors shrink-0",
                    action.colorClass
                )}>
                    {action.imageUrl ? (
                        <img 
                            src={action.imageUrl} 
                            alt={t(action.labelKey)}
                            className="w-5 h-5 object-contain" 
                        />
                    ) : (
                        Icon && <Icon size={20} />
                    )}
                </div>
                <h3 className="text-sm font-semibold text-default group-hover:text-primary transition-colors">
                    {t(action.labelKey)}
                </h3>
            </div>
        </DetailPanelCard>
    );

    if (action.to) {
        return (
            <Link to={action.to} className="block group">
                {cardContent}
            </Link>
        );
    }

    return (
        <button 
            type="button"
            onClick={handleNotImplementedClick} 
            className="block group w-full text-left cursor-pointer"
        >
            {cardContent}
        </button>
    );
}
