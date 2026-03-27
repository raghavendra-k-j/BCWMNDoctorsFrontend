import { toAppError } from "@/core/error/app-error-factory";
import { formatDate } from "@/core/utils/date-fmt";
import type { ConfigItem } from "@/domain/configmgmt/models/config-mgmt-models";
import { getConfigDataTypeLabel } from "@/domain/configmgmt/models/config-mgmt-models";
import { useSessionStore } from "@/features/session/context";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { DataTableContainer } from "@/features/shared/components/containers/data-table-container";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { DataTable, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/components";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { baseNamespace, configMgmtNamespace } from "@/i18n/namespaces";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/ui/components/alert-dialog";
import { Badge } from "@/ui/components/badge";
import { SearchInput } from "@/ui/components/search-input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/ui/components/select";
import { toast } from "@/ui/components/toast";
import type { TFunction } from "i18next";
import { Edit, Settings, Trash2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { ConfigUpsertView } from "../upsert/view";
import { ConfigsListContext, ConfigsListStore, useConfigsListStore } from "./store";


export default function ConfigsListPage() {
    const sessionStore = useSessionStore();
    const storeRef = useRef<ConfigsListStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new ConfigsListStore({ sessionStore });
    }
    const store = storeRef.current;
    const { t } = useTranslation([configMgmtNamespace, baseNamespace]);

    useEffect(() => {
        if (store.configsListState.isInit) {
            store.loadConfigsList();
        }
    }, []);

    return (
        <ConfigsListContext.Provider value={store}>
            <AdminFixedMain>

                {/* Header */}
                <AdminPageHeaderBar>

                    {/* Title */}
                    <AdminTitleGroup>
                        <AdminPageCrumb
                            title={t('list.title', { ns: configMgmtNamespace })}
                            icon={Settings}
                        />
                    </AdminTitleGroup>

                    {/* Actions */}
                    <AdminActionsGroup>
                        <SearchInput
                            className="w-full max-w-md"
                            placeholder={t('list.search.placeholder', { ns: configMgmtNamespace })}
                            onTextChanged={(text) => store.changeSearchQuery(text)}
                        />
                        <GroupFilterSelect t={t} />
                        <CreateButton
                            text={t('actions.create', { ns: configMgmtNamespace })}
                            onClick={() => store.openConfigUpsertModal()}
                        />
                    </AdminActionsGroup>

                </AdminPageHeaderBar>

                {/* Table */}
                <ConfigsTable t={t} />


                {/* Upsert Modal */}
                <Observer>
                    {() => {
                        const modalState = store.upsertModalState;
                        if (!modalState?.isOpen) {
                            return null;
                        }
                        return (<ConfigUpsertView
                            config={modalState.config}
                            mode={modalState.mode}
                            onClose={() => store.closeUpsertModal()}
                            onSave={() => {
                                store.closeUpsertModal();
                                store.resetAndLoadConfigsList()
                            }}
                        />);
                    }}
                </Observer>


                {/* Delete Modal */}
                <Observer>
                    {() => {
                        const modalState = store.deleteModalState;
                        if (!modalState?.isOpen) {
                            return null;
                        }
                        return (
                            <DeleteConfigDialog
                                t={t}
                                config={modalState.config}
                                onConfirm={async () => {
                                    const result = await store.deleteConfig(modalState.config.configId);
                                    if (!result.isError()) {
                                        toast.success(t('messages.success.deleted', { ns: configMgmtNamespace }));
                                        store.closeDeleteModal();
                                        store.resetAndLoadConfigsList();
                                    } else {
                                        toast.error(t('messages.error.deletefailed', { ns: configMgmtNamespace }), {
                                            description: result.getError().message
                                        });
                                    }
                                }}
                                onCancel={() => store.closeDeleteModal()}
                            />
                        );
                    }}
                </Observer>


            </AdminFixedMain>
        </ConfigsListContext.Provider>
    );
}


type GroupFilterSelectProps = {
    t: TFunction;
}

function GroupFilterSelect({ t }: GroupFilterSelectProps) {
    const store = useConfigsListStore();

    return (
        <Observer>
            {() => {
                const groups = store.availableGroups;
                if (groups.length === 0) {
                    return null;
                }
                return (
                    <Select
                        value={store.groupFilter ?? "all"}
                        onValueChange={(value) => store.changeGroupFilter(value === "all" ? null : value)}
                    >
                        <SelectTrigger className="w-40">
                            <SelectValue placeholder={t('filter.group.placeholder', { ns: configMgmtNamespace })} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">{t('filter.group.all', { ns: configMgmtNamespace })}</SelectItem>
                            {groups.map((group: any) => (
                                <SelectItem key={group} value={group}>
                                    {group}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                );
            }}
        </Observer>
    );
}


type ConfigsTableProps = {
    t: TFunction;
}

function ConfigsTable({ t }: ConfigsTableProps) {
    const store = useConfigsListStore();
    
    const columns = useMemo<ColumnDef<ConfigItem>[]>(() => {
        const baseColumns: ColumnDef<ConfigItem>[] = [
            {
                id: "configKey",
                headerRenderFn: () => t('table.columns.key', { ns: configMgmtNamespace }),
                cellRenderFn: (config: ConfigItem) => (
                    <span className="font-mono text-sm">{config.configKey}</span>
                ),
                width: { kind: "flex", weight: 2, min: 200 },
            },
            {
                id: "configValue",
                headerRenderFn: () => t('table.columns.value', { ns: configMgmtNamespace }),
                cellRenderFn: (config: ConfigItem) => {
                    const displayValue = config.configValue.length > 50
                        ? config.configValue.substring(0, 50) + '...'
                        : config.configValue;
                    return (
                        <span className="font-mono text-sm text-muted-foreground">
                            {displayValue}
                        </span>
                    );
                },
                width: { kind: "flex", weight: 2, min: 200 },
            },
            {
                id: "dataType",
                headerRenderFn: () => t('table.columns.datatype', { ns: configMgmtNamespace }),
                cellRenderFn: (config: ConfigItem) => (
                    <Badge variant="outline">{getConfigDataTypeLabel(config.dataType)}</Badge>
                ),
                width: { kind: "flex", weight: 1, min: 100 },
            },
            {
                id: "configGroup",
                headerRenderFn: () => t('table.columns.group', { ns: configMgmtNamespace }),
                cellRenderFn: (config: ConfigItem) => config.configGroup ?? '-',
                width: { kind: "flex", weight: 1, min: 120 },
            },
            {
                id: "updatedAt",
                headerRenderFn: () => t('table.columns.updatedat', { ns: configMgmtNamespace }),
                cellRenderFn: (config: ConfigItem) => formatDate(config.updatedAt),
                width: { kind: "flex", weight: 1, min: 140 },
            },
            {
                id: "actions",
                headerRenderFn: () => t('table.columns.actions', { ns: configMgmtNamespace }),
                cellRenderFn: (config: ConfigItem) => (
                    <ActionCell
                        actions={[
                            {
                                label: t('actions.edit', { ns: baseNamespace }),
                                icon: Edit,
                                onClick: () => store.openConfigUpsertModal({ config })
                            },
                            {
                                label: t('actions.delete', { ns: baseNamespace }),
                                icon: Trash2,
                                onClick: () => store.openDeleteModal(config),
                                variant: "destructive" as const
                            }
                        ]}
                    />
                ),
                width: { kind: "flex", weight: 1, min: 80 },
            }
        ];

        return baseColumns;
    }, [t, store]);

    return (
        <DataTableContainer>
            <DataTable
                columns={columns}
                isInit={() => store.configsListState.isInit}
                isLoading={() => store.configsListState.isLoading}
                isError={() => store.configsListState.isError}
                isLoaded={() => store.configsListState.isLoaded}
                getError={() => store.configsListState.error}
                getData={() => store.filteredConfigsList}
                onRowClick={(config: ConfigItem) => store.openConfigUpsertModal({ config })}
                errorRenderFn={(error) => {
                    const appError = toAppError(error);
                    return (
                        <DataTableError
                            message={appError.message}
                            description={appError.description}
                            appError={appError}
                            retryOptions={{ onRetry: () => store.loadConfigsList() }}
                        />
                    );
                }}
                emptyRenderFn={() => (
                    <DataTableEmpty
                        description={store.hasSearchOrFilter ?
                            t('list.empty.nosearchresults', { ns: configMgmtNamespace }) :
                            t('list.empty.nodata', { ns: configMgmtNamespace })
                        }
                    />
                )}
            />
        </DataTableContainer>
    );
}


type DeleteConfigDialogProps = {
    t: TFunction;
    config: ConfigItem;
    onConfirm: () => void;
    onCancel: () => void;
}

function DeleteConfigDialog({ t, config, onConfirm, onCancel }: DeleteConfigDialogProps) {
    return (
        <AlertDialog open={true} onOpenChange={onCancel}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>{t('delete.title', { ns: configMgmtNamespace })}</AlertDialogTitle>
                    <AlertDialogDescription>
                        {t('delete.description', { ns: configMgmtNamespace, key: config.configKey })}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel onClick={onCancel}>
                        {t('actions.cancel', { ns: baseNamespace })}
                    </AlertDialogCancel>
                    <AlertDialogAction onClick={onConfirm}>
                        {t('actions.delete', { ns: baseNamespace })}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}
