import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { SearchInput } from "@/ui/components/search-input";
import { AdminPageLoader } from "@/features/shared/components/states/admin-page-loader";
import { AdminPageError } from "@/features/shared/components/states/admin-page-error";
import { FilterByStatusPopover } from "@/features/shared/components/filters/activate-status-filter";
import { DoctorFeeListContext, DoctorFeeListStore, useDoctorFeeListStore } from "./store";
import { DoctorFeesTableView } from "./table-view";
import { AddFeeDialog } from "./add-fee-dialog";
import { DeactivateDialog } from "@/features/shared/components/status-change-dialog/deactivate-dialog";
import { ResEither } from "@/core/utils/res-either";
import { commonNamespace } from "@/i18n/namespaces";
import { deactivateDoctorFee } from "@/domain/usermgmt/services/staffs-service";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { CreateDoctorFeeReq } from "@/domain/usermgmt/models/create-doctor-fee-req";
import { staffMgmtNamespace } from "@/i18n/namespaces";
import { Observer } from "mobx-react-lite";
import { useStaffDetailsStore } from "../context";

export default function DoctorFeePage() {
    const staffDetails = useStaffDetailsStore();
    const staffId = staffDetails.staffId;
    const { t } = useTranslation([staffMgmtNamespace]);
    const storeRef = useRef<DoctorFeeListStore | null>(null);
    const [showAdd, setShowAdd] = useState(false);
    if (!storeRef.current) {
        storeRef.current = new DoctorFeeListStore({ staffId: staffId, t: t });
    }
    const store = storeRef.current;

    useEffect(() => {
        store.loadFees();
    }, []);

    return (
        <DoctorFeeListContext.Provider value={store}>
            <Observer>
                {() => (
                    <AdminFixedMain>
                        <Header onAdd={() => setShowAdd(true)} />
                        <AdminDataTableContainer>
                            <DoctorFeesTableView />
                        </AdminDataTableContainer>

                        {/* Add Fee Dialog */}
                        {showAdd && (
                            <AddFeeDialog
                                onClose={() => setShowAdd(false)}
                                onSave={(req: CreateDoctorFeeReq) => store.addFee(req).then(() => setShowAdd(false))}
                                addingState={() => store.addingFeeState}
                            />
                        )}

                        {/* Deactivate Fee Dialog */}
                        <Observer>
                            {() => {
                                if (store.deactivatingFeeId) {
                                    const feeId = store.deactivatingFeeId;
                                    return (
                                        <DeactivateDialog
                                            title={t('deactivate_fee_dialog_title', { ns: staffMgmtNamespace })}
                                            onConfirm={async (reason) => {
                                                    const res = await deactivateDoctorFee(feeId, reason);
                                                    if (!res.isError()) {
                                                        await store.loadFees();
                                                        store.setDeactivatingFee(null);
                                                    }
                                                    if (res.isError()) {
                                                        // convert to void-typed ResEither
                                                        return ResEither.error(res.getError());
                                                    }
                                                    return ResEither.data(undefined);
                                                }}
                                            onCancel={() => store.setDeactivatingFee(null)}
                                            successMessage={t('deactivate_success_message', { ns: commonNamespace })}
                                            onSuccess={() => { store.setDeactivatingFee(null); }}
                                        />
                                    );
                                }
                                return null;
                            }}
                        </Observer>
                    </AdminFixedMain>
                )}
            </Observer>
        </DoctorFeeListContext.Provider>
    );
}

function Header({ onAdd }: { onAdd: () => void; }) {
    const store = useDoctorFeeListStore();
    const { t } = useTranslation([staffMgmtNamespace]);
    return (
        <AdminPageHeaderBar>
            <AdminTitleGroup>
                <AdminPageCrumb title={t('staff_details_fee_details_title', { ns: staffMgmtNamespace })} />
            </AdminTitleGroup>
            <AdminActionsGroup className="flex-1 justify-end">
                <SearchInput className="w-full max-w-lg" placeholder={t('search_placeholder', { ns: staffMgmtNamespace })}
                    onTextChanged={(text) => { store.changeSearchQuery(text); }} />
                <FilterByStatusPopover
                    isActive={() => store.isActiveFilter}
                    onChange={(v) => store.changeIsActiveFilter(v)}
                />
                <CreateButton onClick={() => onAdd()} text={t('staff_details_fee_add_btn', { ns: staffMgmtNamespace })} />
            </AdminActionsGroup>
        </AdminPageHeaderBar>
    );
}
