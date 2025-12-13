import { useTranslation } from "react-i18next";
import { formatPhone } from "@/core/utils/phone-fmt";
import { Avatar } from "@/ui/components/avatar";
import { apptMgmtOldNamespace } from "@/i18n/namespaces";

interface PatientInfoItemViewProps {
    patientId: string;
    name: string;
    phone?: string | null;
    email?: string | null;
    profilePicUrl?: string | null;
    trailing?: React.ReactNode;
}

export function PatientInfoItemView({ patientId, name, phone, email, profilePicUrl, trailing }: PatientInfoItemViewProps) {
    const { t } = useTranslation(apptMgmtOldNamespace);

    return (
        <div className="flex items-start gap-4 px-4 py-3">
            <Avatar
                id={patientId}
                name={name}
                imageUrl={profilePicUrl}
                sizeClass="size-12"
                textSizeClass="text-2xl"
                className="rounded-lg"
            />
            <div className="flex-1">
                <div className="text-xs text-secondary uppercase tracking-wide mb-0.5">
                    {t("labels.patient")}
                </div>
                <div className="font-medium text-base-m">{name}</div>
                <div className="space-x-1 text-secondary text-sm">
                    {phone && <span>{formatPhone(phone)}</span>}
                    {phone && email && <span>·</span>}
                    {email && <span>{email}</span>}
                </div>
            </div>
            {trailing && <div className="shrink-0">{trailing}</div>}
        </div>
    );
}