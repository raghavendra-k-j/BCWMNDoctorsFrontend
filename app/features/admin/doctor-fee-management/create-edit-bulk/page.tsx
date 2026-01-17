"use client";

import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { Observer } from "mobx-react-lite";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { DetailPanelCard, DetailPanelContent, DetailPanelHeader, DetailPanelTitle } from "@/features/shared/components/card/detail-panel-card";
import { Button } from "@/ui/components/button";
import { SelectFormField } from "@/ui/components/select-field/select-form-field";
import { TextFormField } from "@/ui/components/text-field/text-form-field";
import { RadioGroup } from "@/ui/components/radio/radio-group";
import { RadioField } from "@/ui/components/radio-field/radio-field";
import { SelectList, SelectListItem } from "@/ui/components/select-list/select-list";
// using native editable table for fees
import { Check, ChevronDown, User, Video, Users } from "lucide-react";
import { baseNamespace, staffMgmtNamespace } from "@/i18n/namespaces";
import { DoctorFeeBulkStore, DoctorFeeBulkContext, useDoctorFeeBulkStore } from "./store";
import { cn } from "@/ui/utils/cn";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { useEffect } from "react";
import { ConsultationMode } from "@/domain/common/models/consulation-mode";

export default function DoctorFeeBulkPage() {
    const { t } = useTranslation([staffMgmtNamespace, baseNamespace]);
    const storeRef = useRef<DoctorFeeBulkStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new DoctorFeeBulkStore(t);
    }

    const store = storeRef.current;

    useEffect(() => {
        store.loadInitData();
    }, [store]);

    return (
        <DoctorFeeBulkContext.Provider value={store}>
            <AdminFixedMain>
                <AdminPageHeaderBar>
                    <AdminTitleGroup>
                        <AdminPageCrumb
                            title="Doctor Fee Management"
                            variant="inactive"
                            icon={Users}
                        />
                        <AdminPageCrumbSeparator />
                        <AdminPageCrumb
                            title="Fee Creation for Complete Branch"
                            variant="active"
                        />
                    </AdminTitleGroup>

                    <Observer>
                        {() => (
                            <Button
                                onClick={() => store.save()}
                                loading={store.saveState.isLoading}
                            >
                                {t('actions.save', { ns: baseNamespace })}
                            </Button>
                        )}
                    </Observer>
                </AdminPageHeaderBar>

                <AdminScrollableContainer>
                    <Observer>
                        {() => {
                            if (store.initDataState.isLoading) return <AdminPageLoader />;
                            if (store.initDataState.isError) return <AdminPageError appError={store.initDataState.error} onRetry={() => store.loadInitData()} />;
                            return <MainForm />;
                        }}
                    </Observer>
                </AdminScrollableContainer>
            </AdminFixedMain>
        </DoctorFeeBulkContext.Provider>
    );
}

function MainForm() {
    const store = useDoctorFeeBulkStore();

    return (
        <div className="flex flex-col gap-4 lg:gap-6 p-4 lg:p-6">
            <DetailPanelCard>
                <DetailPanelContent className="grid grid-cols-12 gap-6 p-4 lg:p-6">
                    {/* Selection Section */}
                    <div className="col-span-12 lg:col-span-6">
                        <SelectFormField
                            id="branch-select"
                            label="Branch"
                            placeholder="Select Branch"
                            field={store.branch}
                            options={store.branchOptions}
                            optionValue={(o) => o}
                            optionLabel={(o) => o}
                            required
                        />
                    </div>

                    <div className="col-span-12 lg:col-span-6">
                        <label className="text-sm font-medium mb-1.5 block">Consultation Mode <span className="text-destructive">*</span></label>
                        <SelectList
                            multiple={true}
                            dataSource={{ type: "sync", options: store.consultationModeOptions }}
                            selectedOptionKeys={new Set(store.consultationMode.value)}
                            onOptionsConfirmed={(keys) => store.consultationMode.set(Array.from(keys) as string[])}
                            keyExtractor={(opt) => opt.value}
                            itemRenderer={(opt, s) => (
                                <SelectListItem
                                    key={opt.value}
                                    item={opt}
                                    store={s}
                                    label={
                                        <div className="flex items-center gap-2">
                                            <span>{opt.label}</span>
                                        </div>
                                    }
                                />
                            )}
                            trigger={
                                <Button variant="outline" className="w-full justify-between h-10 px-3 font-normal">
                                    <span className="truncate">
                                        {store.consultationMode.value.length === 0
                                            ? "Select Consultation Modes..."
                                            : store.consultationMode.value.map(val => ConsultationMode.fromValue(val)?.label ?? val).join(", ")}
                                    </span>
                                </Button>
                            }
                        />
                        {store.consultationMode.errorMessage && (
                            <p className="text-[0.8rem] font-medium text-destructive mt-1">{store.consultationMode.errorMessage}</p>
                        )}
                    </div>

                    <div className="col-span-12">
                        <label className="text-sm font-medium mb-3 block">Apply To</label>
                        <Observer>
                            {() => (
                                <RadioGroup
                                    value={store.applyTo.value}
                                    onValueChange={(val) => store.applyTo.set(val)}
                                    className="flex gap-6"
                                >
                                    {store.applyToOptions.map((opt) => (
                                        <RadioField
                                            key={opt.value}
                                            id={`apply-to-${opt.value}`}
                                            label={opt.label}
                                            value={opt.value}
                                        />
                                    ))}
                                </RadioGroup>
                            )}
                        </Observer>
                    </div>

                    <Observer>
                        {() => store.applyTo.value === "selected" ? (
                            <div className="col-span-12 animate-in fade-in slide-in-from-top-2">
                                <label className="text-sm font-medium mb-1.5 block">Select Doctors</label>
                                <SelectList
                                    multiple={true}
                                    dataSource={{ type: "sync", options: store.doctorOptions }}
                                    selectedOptionKeys={new Set(store.selectedDoctors.value)}
                                    onOptionsConfirmed={(keys) => store.selectedDoctors.set(Array.from(keys) as string[])}
                                    keyExtractor={(doc) => doc.staffId}
                                    itemRenderer={(doc, s) => (
                                        <SelectListItem
                                            key={doc.staffId}
                                            item={doc}
                                            store={s}
                                            label={
                                                <div className="flex items-center gap-2">
                                                    <div className="size-6 rounded-full bg-primary/10 flex items-center justify-center">
                                                        <User size={12} className="text-primary" />
                                                    </div>
                                                    <div className="flex flex-col">
                                                        <span className="text-sm font-medium">{doc.firstName} {doc.lastName ?? ''}</span>
                                                        <span className="text-xs text-secondary">{doc.username}</span>
                                                    </div>
                                                </div>
                                            }
                                        />
                                    )}
                                    searchOptions={{
                                        placeholder: "Search doctors by name or code...",
                                        searchFunction: (docs: any[], query: string) =>
                                            docs.filter((doc: any) =>
                                                doc.firstName.toLowerCase().includes(query.toLowerCase()) ||
                                                (doc.lastName && doc.lastName.toLowerCase().includes(query.toLowerCase())) ||
                                                doc.username.toLowerCase().includes(query.toLowerCase())
                                            )
                                    }}
                                    trigger={
                                        <Button variant="outline" className="w-full justify-between h-10 px-3 font-normal" disabled={!store.branch.value}>
                                            <span className="truncate">
                                                {store.selectedDoctors.value.length === 0
                                                    ? "Select Doctors..."
                                                    : `${store.selectedDoctors.value.length} Doctors Selected`}
                                            </span>
                                            <ChevronDown size={16} className="opacity-50" />
                                        </Button>
                                    }
                                />
                                {store.selectedDoctors.errorMessage && (
                                    <p className="text-[0.8rem] font-medium text-destructive mt-1">{store.selectedDoctors.errorMessage}</p>
                                )}
                            </div>
                        ) : null}
                    </Observer>

                    {/* Fee Details Section */}

                    <div className="col-span-12">
                        <Observer>
                            {() => (
                                <div className="rounded-lg border bg-white p-4">
                                    <div className="mb-3 font-medium">Consultation Fees</div>
                                    <div className="overflow-x-auto">
                                        <table className="w-full table-auto border-collapse">
                                            <thead>
                                                <tr className="bg-gray-50 text-sm text-gray-700">
                                                    <th className="text-left p-3 border">Type</th>
                                                    <th className="text-left p-3 border">Online (₹)</th>
                                                    <th className="text-left p-3 border">Offline (₹)</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {store.feeTypeOptions.map((t) => {
                                                    const fees = store.feeMatrix[t.apptTypeId] ?? { online: 0, offline: 0 };
                                                    return (
                                                        <tr key={t.apptTypeId} className="text-sm">
                                                            <td className="p-3 border align-middle">{t.name}</td>
                                                            <td className="p-3 border align-middle">
                                                                <input
                                                                    type="number"
                                                                    min={0}
                                                                    className="w-full border rounded px-2 py-1"
                                                                    value={fees.online}
                                                                    onChange={(e) => store.updateFee(t.apptTypeId, "online", parseFloat(e.target.value || "0"))}
                                                                />
                                                            </td>
                                                            <td className="p-3 border align-middle">
                                                                <input
                                                                    type="number"
                                                                    min={0}
                                                                    className="w-full border rounded px-2 py-1"
                                                                    value={fees.offline}
                                                                    onChange={(e) => store.updateFee(t.apptTypeId, "offline", parseFloat(e.target.value || "0"))}
                                                                />
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}
                        </Observer>
                    </div>
                </DetailPanelContent>
            </DetailPanelCard>
        </div>
    );
}

