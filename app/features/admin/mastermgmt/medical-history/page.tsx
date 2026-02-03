"use client"

import { observer, Observer } from 'mobx-react-lite';
import { useEffect, useRef } from 'react';
import { MedicalHistoryTable } from './components/medical-history-table';
import { MedicalHistoryUnifiedFilter } from './components/medical-history-unified-filter';
import { MedicalHistoryContext } from './context';
import { MedicalHistoryStore } from './store';

import { useSessionStore } from '@/features/session/context';
import { AdminMain } from '@/features/shared/components/admin-containers/admin-main';
import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from '@/features/shared/components/admin-containers/admin-page-header-container';
import { AdminPageCrumb } from '@/features/shared/components/admin-containers/admin-page-title';
import { AdminDataTableContainer } from '@/features/shared/components/admin-containers/data-table-container';
import { CreateButton } from '@/features/shared/components/button/create-button';
import { AdminPageForbidden } from '@/features/shared/components/states/admin-page-forbidden';
import { canCreateMedicalHistoryMasterData, canViewMedicalHistoryMasterData } from '@/features/shared/permissions/master-data-permissions';
import { commonNamespace, medicalHistoryNamespace } from '@/i18n/namespaces';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/ui/components/alert-dialog';
import { Drawer, DrawerContent } from '@/ui/components/drawer';
import { SearchInput } from '@/ui/components/search-input';
import { ClipboardList } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { MedicalHistoryUpsertView } from './components/medical-history-modal';

const MedicalHistoryPage = observer(() => {
    const storeRef = useRef<MedicalHistoryStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new MedicalHistoryStore();
    }
    const store = storeRef.current;
    const { t } = useTranslation([medicalHistoryNamespace, commonNamespace]);
    const sessionStore = useSessionStore();

    useEffect(() => {
        store.loadList();
    }, [store]);

    if (!canViewMedicalHistoryMasterData(sessionStore.adminUser.sessionRole)) {
        return (
            <AdminMain scrollable={true} centered={true}>
                <AdminPageForbidden />
            </AdminMain>
        );
    }

    return (
        <MedicalHistoryContext.Provider value={store}>
            <AdminMain scrollable={false}>
                <AdminPageHeaderBar className="z-10 relative">
                    <AdminTitleGroup>
                        <AdminPageCrumb
                            title={t('master.title')}
                            icon={ClipboardList}
                        />
                    </AdminTitleGroup>

                    <AdminActionsGroup>
                        <SearchInput
                            className="w-full max-w-md"
                            placeholder={t('master.filters.search')}
                            onTextChanged={(text) => store.changeSearchQuery(text)}
                        />
                        <MedicalHistoryUnifiedFilter />

                        {canCreateMedicalHistoryMasterData(sessionStore.adminUser.sessionRole) && (
                            <CreateButton
                                text={t('master.actions.add')}
                                onClick={() => store.openUpsertDrawer()}
                            />
                        )}
                    </AdminActionsGroup>
                </AdminPageHeaderBar>

                <AdminDataTableContainer>
                    <MedicalHistoryTable />
                </AdminDataTableContainer>

                <Observer>
                    {() => (
                        <Drawer
                            open={store.isUpsertDrawerOpen}
                            onOpenChange={(open) => !open && store.closeUpsertDrawer()}
                            direction="right"
                        >
                            <DrawerContent className="h-full flex flex-col w-[400px] sm:w-[500px]">
                                <MedicalHistoryUpsertView />
                            </DrawerContent>
                        </Drawer>
                    )}
                </Observer>

                <Observer>
                    {() => (
                        <AlertDialog
                            open={store.isDeleteConfirmationOpen}
                            onOpenChange={(open) => !open && store.closeDeleteConfirmation()}
                        >
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>{t('master.delete_title')}</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        {t('master.delete_description')}
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel disabled={store.isDeleteInProgress}>{t('actions.cancel')}</AlertDialogCancel>
                                    <AlertDialogAction
                                        className="bg-red-600 hover:bg-red-700 focus:ring-red-600 border-none"
                                        disabled={store.isDeleteInProgress}
                                        onClick={(e) => {
                                            e.preventDefault();
                                            if (store.deletingItemId) {
                                                store.deleteItem(store.deletingItemId);
                                            }
                                        }}
                                    >
                                        {store.isDeleteInProgress ? t('actions.deleting') : t('master.actions.delete')}
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    )}
                </Observer>
            </AdminMain>
        </MedicalHistoryContext.Provider>
    );
});

export default MedicalHistoryPage;
