"use client"

import React, { useEffect, useRef } from 'react';
import { observer, Observer } from 'mobx-react-lite';
import { MedicalHistoryStore } from './store';
import { MedicalHistoryContext } from './context';
import { MedicalHistoryTable } from './components/medical-history-table';
import { MedicalHistoryUnifiedFilter } from './components/medical-history-unified-filter';
import { MedicalHistoryUpsertView } from './components/medical-history-upsert';
import { AdminFixedMain } from '@/features/shared/components/admin-containers/admin-main';
import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from '@/features/shared/components/admin-containers/admin-page-header-container';
import { AdminPageCrumb } from '@/features/shared/components/admin-containers/admin-page-title';
import { AdminDataTableContainer } from '@/features/shared/components/admin-containers/data-table-container';
import { CreateButton } from '@/features/shared/components/button/create-button';
import { ClipboardList } from 'lucide-react';
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle, DrawerDescription } from '@/ui/components/drawer';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/ui/components/alert-dialog';
import { SearchInput } from '@/ui/components/search-input';
import { useTranslation } from 'react-i18next';
import { medicalHistoryNamespace, commonNamespace } from '@/i18n/namespaces';

const MedicalHistoryPage = observer(() => {
    const storeRef = useRef<MedicalHistoryStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new MedicalHistoryStore();
    }
    const store = storeRef.current;
    const { t } = useTranslation([medicalHistoryNamespace, commonNamespace]);

    useEffect(() => {
        store.loadList();
    }, [store]);

    return (
        <MedicalHistoryContext.Provider value={store}>
            <AdminFixedMain>
                <AdminPageHeaderBar className="z-10 relative">
                    <AdminTitleGroup>
                        <AdminPageCrumb
                            title={t('master.title', { defaultValue: 'Medical History Master Data' })}
                            icon={ClipboardList}
                        />
                    </AdminTitleGroup>

                    <AdminActionsGroup>
                        <SearchInput
                            className="w-full max-w-md"
                            placeholder={t('master.filters.search', { defaultValue: 'Search by display name...' })}
                            onTextChanged={(text) => store.changeSearchQuery(text)}
                        />
                        <MedicalHistoryUnifiedFilter />
                        <CreateButton
                            text={t('master.actions.add', { defaultValue: 'Add History Item' })}
                            onClick={() => store.openUpsertDrawer()}
                        />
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
                            <DrawerContent className="h-full">
                                <DrawerHeader className="border-b">
                                    <DrawerTitle>{store.upsertItemId ? t('master.actions.edit', { defaultValue: 'Edit History Item' }) : t('master.actions.add', { defaultValue: 'Add History Item' })}</DrawerTitle>
                                    <DrawerDescription>
                                        {t('master.upsert_description', { defaultValue: 'Configure the display and input settings for this medical history item.' })}
                                    </DrawerDescription>
                                </DrawerHeader>
                                <div className="flex-1 overflow-hidden">
                                    <MedicalHistoryUpsertView />
                                </div>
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
                                    <AlertDialogTitle>{t('master.delete_title', { defaultValue: 'Are you sure?' })}</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        {t('master.delete_description', { defaultValue: 'This action cannot be undone. This will permanently delete the medical history item.' })}
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel disabled={store.isDeleteInProgress}>{t('actions.cancel', { ns: commonNamespace })}</AlertDialogCancel>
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
                                        {store.isDeleteInProgress ? t('actions.deleting', { ns: commonNamespace, defaultValue: 'Deleting...' }) : t('master.actions.delete', { defaultValue: 'Delete Item' })}
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    )}
                </Observer>

            </AdminFixedMain>
        </MedicalHistoryContext.Provider>
    );
});

export default MedicalHistoryPage;
