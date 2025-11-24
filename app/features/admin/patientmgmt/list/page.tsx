import type { PatientListItem } from "@/domain/patientmgmt/models/patient-list-item";
import { useSessionStore } from "@/features/session/context";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { FilterByStatusPopover } from "@/features/shared/components/filters/activate-status-filter";
import { AdminPageForbidden } from "@/features/shared/components/states/admin-page-forbidden";
import { DeactivateDialog } from "@/features/shared/components/status-change-dialog/deactivate-dialog";
import { canCreatePatient, canViewPatient } from "@/features/shared/permission/patientmgmt";
import { adminNewPatientRoute } from "@/features/shared/routes/admin-routes";
import { commonNamespace, patientManagementNamespace } from '@/i18n/namespaces';
import { SearchInput } from "@/ui/components/search-input";
import { Avatar } from "@/ui/components/avatar";
import { Users } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
import { useTranslation } from 'react-i18next';
import { useNavigate } from "react-router";
import { PatientListContext, PatientListPageStore, usePatientListStore } from "./store";
import { PatientTableView } from "./table-view";
import { serverFileUrlSafe } from "@/infra/api/server-file";


export default function PatientListPage() {
    const sessionStore = useSessionStore();
    if (!canViewPatient(sessionStore.adminUser)) {
        return (<AdminPageForbidden />);
    }

    const storeRef = useRef<PatientListPageStore | null>(null);
    const navigate = useNavigate();

    const { t } = useTranslation([patientManagementNamespace, commonNamespace]);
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
                                        title={store.t('deactivate_patient_modal_title', { ns: patientManagementNamespace })}

                                        onConfirm={(reason) => store.deactivatePatient(patient.patientId, reason)}
                                        onCancel={() => store.setDeactivateModalOpen(null)}
                                        successMessage={store.t('deactivate_patient_success_message', { ns: patientManagementNamespace })}
                                        onSuccess={() => { store.setDeactivateModalOpen(null); store.resetAndLoadPatientsList(); }}
                                        preview={<PatientPreview patient={patient} />}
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
                    title={store.t('all_patients_page_title', { ns: patientManagementNamespace })}
                    icon={Users}
                />
            </AdminTitleGroup>
            <AdminActionsGroup className="flex-1 justify-end">
                <SearchInput
                    className="w-full max-w-lg"
                    placeholder={store.t('patients_list_page_search_placeholder', { ns: patientManagementNamespace })}
                    onTextChanged={(text) => { store.changeSearchQuery(text) }}
                />
                <FilterByStatusPopover
                    isActive={() => store.statusFilter}
                    onChange={(status) => store.changeStatusFilter(status)}
                />
                {canCreatePatient(store.sessionStore.adminUser) && <CreateButton
                    onClick={() => navigate(adminNewPatientRoute)}
                    text={store.t('patients_list_btn_create', { ns: patientManagementNamespace })}
                />}
            </AdminActionsGroup>
        </AdminPageHeaderBar>
    );
}


function PatientPreview({ patient }: { patient: PatientListItem }) {
    return (
        <div className="p-4 border border-default rounded shadow-sm bg-surface">
            <div className="flex items-start gap-3">
                <Avatar
                    id={patient.patientId}
                    name={patient.name}
                    imageUrl={serverFileUrlSafe(patient.profilePictureUrl)}
                    sizeClass="size-18 rounded-lg"
                    textSizeClass="text-2xl"
                />
                <div className="flex-1 min-w-0">
                    <div className="font-medium">{patient.name}</div>
                    <div className="text-xs text-secondary mt-1">
                        <div>Hospital No: {patient.hospitalNo || ''}</div>
                        <div>Phone: {patient.phone || ''}</div>
                        <div>Email: {patient.email || ''}</div>
                    </div>
                </div>
            </div>
        </div>
    );
}