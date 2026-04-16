import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import { apptBaseNamespace } from "@/i18n/namespaces";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar/avatar";
import { TruncatedText } from "@/ui/components/truncated-text";
import { cn } from "@/ui/utils/cn";
import { useTranslation } from "react-i18next";

import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

interface ApptPersonViewProps {
    id: string;
    name: string;
    imageUrl?: string | null;
    typeLabel: string;
    subContent?: React.ReactNode;
    detailsLink?: string;
    detailsLinkLabel?: string;
    className?: string;
    liveBadge?: React.ReactNode;
}

/**
 * Base Person View Component.
 * Displays Avatar, Label | ID, Name, and optional SubContent.
 * Code Review: COMPLETED
 */
export function ApptPersonView({
    id,
    name,
    imageUrl,
    typeLabel,
    subContent,
    detailsLink,
    detailsLinkLabel,
    className,
    liveBadge,
}: ApptPersonViewProps) {
    return (
        <div className={cn("flex items-start gap-4 px-4 py-3", className)}>
            <Avatar
                id={id}
                name={name}
                imageUrl={serverFileUrlSafe(imageUrl)}
                sizeClass="size-16"
                textSizeClass="text-3xl"
                className="rounded-lg shrink-0"
            />
            <div className="flex-1 min-w-0">
                <div className="text-xs text-secondary tracking-wide mb-0.5 flex items-center gap-2">
                    <span>{typeLabel}</span>
                    <span className="opacity-50">|</span>
                    <span>{formatHashedId(id)}</span>
                    {liveBadge && <>{liveBadge}</>}
                </div>
                <TruncatedText className="font-medium text-base-m">
                    {name}
                </TruncatedText>
                
                {detailsLink && (
                    <Link 
                        to={detailsLink} 
                        className="flex items-center gap-1 text-sm text-primary hover:text-primary-dark w-fit mt-0.5"
                    >
                        <span>{detailsLinkLabel || "View Details"}</span>
                        <ArrowUpRight className="size-3.5" />
                    </Link>
                )}

                {subContent && (
                    <div>
                        {subContent}
                    </div>
                )}
            </div>
        </div>
    );
}


interface ApptPatientViewProps {
    patientId: string;
    name: string;
    profilePictureUrl?: string | null;
    detailsLink?: string;
    className?: string;
    liveBadge?: React.ReactNode;
}

/**
 * Displays patient information: Avatar, Patient Label, ID, and Name.
 * Code Review: COMPLETED
 */
export function ApptPatientView({ patientId, name, profilePictureUrl, detailsLink, className, liveBadge }: ApptPatientViewProps) {
    const { t } = useTranslation(apptBaseNamespace);
    return (
        <ApptPersonView
            id={patientId}
            name={name}
            imageUrl={profilePictureUrl}
            typeLabel={t("labels.patient", {ns: apptBaseNamespace})}
            detailsLink={detailsLink}
            detailsLinkLabel={t("actions.viewPatientDetails", {ns: apptBaseNamespace})}
            className={className}
            liveBadge={liveBadge}
        />
    );
}


interface ApptDoctorViewProps {
    doctorId: string;
    fullName: string;
    speciality?: string | null;
    profilePictureUrl?: string | null;
    className?: string;
    liveBadge?: React.ReactNode;
}

/**
 * Displays doctor information: Avatar, Doctor Label, ID, Name, and Specialization Badge.
 * Code Review: COMPLETED
 */
export function ApptDoctorView({ doctorId, fullName, speciality, profilePictureUrl, className, liveBadge }: ApptDoctorViewProps) {
    const { t } = useTranslation(apptBaseNamespace);

    return (
        <ApptPersonView
            id={doctorId}
            name={fullName}
            imageUrl={profilePictureUrl}
            typeLabel={t("labels.doctor", {ns: apptBaseNamespace})}
            subContent={speciality ? <TruncatedText className="text-sm text-secondary">{speciality}</TruncatedText> : null}
            className={className}
            liveBadge={liveBadge}
        />
    );
}
