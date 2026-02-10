import type { ObstetricSummary } from "@/domain/patientmgmt/models/obs-summary";
import { baseNamespace } from "@/i18n/namespaces";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import { Droplet } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { usePatientDetailsStore } from "../context";

export function ProfileSummary() {
    const { t } = useTranslation(baseNamespace);
    const store = usePatientDetailsStore();
    return (
        <Observer>
            {() => {
                const patient = store.patientDetails;
                const formattedPatientId = patient.patientId;
                const hasBloodGroup = patient.bloodGroup?.label && patient.bloodRhFactor?.label;
                const bloodGroupText = hasBloodGroup ? `${patient.bloodGroup?.label} ${patient.bloodRhFactor?.label}` : null;

                return (
                    <div>
                        <div className="flex items-baseline gap-2 px-2.5 py-1.5 border-b border-default text-xs">
                            <span className="font-bold uppercase tracking-wider text-secondary">
                                {t('labels.patientId')}:
                            </span>
                            <span className="font-bold text-primary-600">
                                {formattedPatientId}
                            </span>
                        </div>
                        <div className="flex gap-3 items-center px-2.5 py-1.5 align-top">
                            <Avatar
                                id={patient.patientId}
                                name={patient.name}
                                imageUrl={serverFileUrlSafe(patient.profilePictureUrl)}
                                sizeClass="size-10"
                                textSizeClass="text-sm"
                                className="shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                                <div className="text-base-m font-bold text-default truncate">
                                    {patient.name}
                                </div>
                                <div className="flex items-center flex-wrap gap-2 text-sm-m font-semibold text-secondary">
                                    <div className="uppercase">
                                        {patient.age}{t('labels.ageSuffix')}
                                    </div>
                                    {bloodGroupText && (
                                        <div className="flex items-center gap-0.5 uppercase">
                                            <Droplet className="size-2.5 text-error fill-current" />
                                            <span>{bloodGroupText}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                );
            }}
        </Observer>
    );
}

export function ObstetricSummary({ data }: { data: ObstetricSummary }) {
    return (
        <div className="grid grid-cols-4 gap-2 px-2.5 py-2">
            <CountPill
                countLabel="G"
                countValue={data.gravida}
                bgColor="bg-green-50"
                fgColor="text-green-700"
                borderColor="border-green-200"
            />
            <CountPill
                countLabel="P"
                countValue={data.para}
                bgColor="bg-blue-50"
                fgColor="text-blue-700"
                borderColor="border-blue-200"
            />
            <CountPill
                countLabel="E"
                countValue={data.ectopic}
                bgColor="bg-yellow-50"
                fgColor="text-yellow-700"
                borderColor="border-yellow-200"
            />
            <CountPill
                countLabel="M"
                countValue={data.miscarriage}
                bgColor="bg-yellow-50"
                fgColor="text-yellow-700"
                borderColor="border-yellow-200"
            />
            <CountPill
                countLabel="A"
                countValue={data.abortion}
                bgColor="bg-red-50"
                fgColor="text-red-700"
                borderColor="border-red-200"
            />
            <CountPill
                countLabel="L"
                countValue={data.living}
                bgColor="bg-yellow-50"
                fgColor="text-yellow-700"
                borderColor="border-yellow-200"
            />

        </div>
    );
}

function CountPill({
    countLabel,
    countValue,
    bgColor,
    fgColor,
    borderColor
}: {
    countLabel: string;
    countValue: number;
    bgColor: string;
    fgColor: string;
    borderColor: string;
}) {
    return (
        <span
            className={cn(
                "flex items-center justify-center gap-0.5 px-1 py-0.5 text-xs font-semibold border rounded-sm tabular-nums",
                bgColor,
                fgColor,
                borderColor
            )}
        >
            {countLabel}{countValue}
        </span>
    );
}