import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { FilterByStatusPopover } from "@/features/shared/components/filters/activate-status-filter";
import { DeactivateDialog } from "@/features/shared/components/status-change-dialog/deactivate-dialog";
import { commonNamespace, patientMgmtNamespace } from '@/i18n/namespaces';
import { SearchInput } from "@/ui/components/search-input";
import { Users } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from 'react-i18next';
import { useNavigate } from "react-router";
import { PatientListContext, PatientListPageStore, usePatientListStore } from "./store";
import { PatientTableView } from "./table-view";
import { adminNewPatientRoute } from "@/features/shared/routes/admin-routes";
import { canCreatePatient } from "@/domain/common/utils/permission-util";
import { useSessionStore } from "@/features/session/context";

export default function PatientListPage() {
    const sessionStore = useSessionStore();
    const storeRef = useRef<PatientListPageStore | null>(null);
    const navigate = useNavigate();

    const { t } = useTranslation([patientMgmtNamespace, commonNamespace]);
    if (!storeRef.current) {
        storeRef.current = new PatientListPageStore({
            t: t,
            navigate: navigate,
            sessionStore: sessionStore,
        });
    }
    const store = storeRef.current;

    useEffect(() => {
        store.loadPatientsList();
    }, []);

    return (
        <PatientListContext.Provider value={store}>
            <Observer>
                {() => (
                    <AdminFixedMain>
                        <Header />
                        <AdminDataTableContainer>
                            <PatientTableView />
                        </AdminDataTableContainer>

                        {/* Deactivate Modal */}
                        <Observer>
                            {() => {
                                if (store.deactivatingPatient) {
                                    const patient = store.deactivatingPatient;
                                    return (<DeactivateDialog
                                        title={store.t('deactivate_dialog_title', { ns: commonNamespace })}
                                        onConfirm={(reason) => store.deactivatePatient(patient.patientId as any, reason)}
                                        onCancel={() => store.setDeactivateModalOpen(false)}
                                        successMessage={store.t('deactivate_success_message', { ns: commonNamespace })}
                                        onSuccess={() => { store.setDeactivateModalOpen(false); store.resetAndLoadPatientsList(); }}
                                    />);
                                }
                                return null;
                            }}
                        </Observer>

                    </AdminFixedMain>
                )}
            </Observer>
        </PatientListContext.Provider>
    );
}

function Header() {
    const store = usePatientListStore();
    const navigate = useNavigate();
    return (
        <AdminPageHeaderBar>
            <AdminTitleGroup>
                <AdminPageCrumb
                    title={store.t('all_patients_page_title', { ns: patientMgmtNamespace })}
                    icon={Users}
                />
            </AdminTitleGroup>
            <AdminActionsGroup className="flex-1 justify-end">
                <SearchInput
                    className="w-full max-w-lg"
                    placeholder={store.t('patients_list_page_search_placeholder', { ns: patientMgmtNamespace })}
                    onTextChanged={(text) => { store.changeSearchQuery(text) }}
                />
                <FilterByStatusPopover
                    isActive={() => store.statusFilter}
                    onChange={(status) => store.changeStatusFilter(status)}
                />
                {canCreatePatient(store.actor) && <CreateButton
                    onClick={() => navigate(adminNewPatientRoute)}
                    text={store.t('patients_list_btn_create', { ns: patientMgmtNamespace })}
                />}
            </AdminActionsGroup>
        </AdminPageHeaderBar>
    );
}