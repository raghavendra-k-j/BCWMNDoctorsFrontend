import type { AppError } from "@/core/error/app-error";
import type { IcdCode } from "@/domain/common/models/icd-code-models";
import { IcdSearchMode } from "@/domain/common/models/icd-code-models";
import { baseNamespace, icdNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { InputGroup, InputGroupButton, InputGroupText } from "@/ui/components/input-group";
import { SearchInput } from "@/ui/components/search-input";
import { DataStatus } from "@/ui/utils/data-state";
import {
    ArrowLeft,
    Check,
    ChevronLeft,
    ChevronRight,
    ExternalLink,
    Filter,
    SearchX,
    Settings2,
    Zap
} from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useCallback, useEffect, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { HighlightedText, IcdCodeBadge, ShimmerLoadingState } from "./components";
import { IcdSelectorContext, IcdSelectorStore, useIcdSelectorStore } from "./store";

/**
 * Main IcdSelector Component 
 */
export function IcdCodeSelector() {
    const { t } = useTranslation(icdNamespace);
    const store = useMemo(() => new IcdSelectorStore({
        t: t,
        initialValue: null,
        onSelected: (value) => {
            console.log(value);
        },
        enableSearchModeChange: true,
    }), []);

    useEffect(() => {
        store.mount();
        return () => {
            store.unmount();
        };
    }, [store]);

    return (
        <IcdSelectorContext.Provider value={store}>
            <SelectorContainer />
        </IcdSelectorContext.Provider>
    );
}

/* 
* Container for Header, Footer and Main Content based on the View Mode 
*/
function SelectorContainer() {
    const store = useIcdSelectorStore();
    return (
        <div className="flex flex-col bg-surface rounded-(--popover-border-radius) shadow-(--popover-shadow) divide-y divide-default w-full overflow-hidden h-[400px]">
            <Observer>
                {() => (
                    store.viewMode === "settings"
                        ? <SettingsHeader />
                        : <ListHeader />
                )}
            </Observer>
            <Observer>
                {() => (
                    store.viewMode === "settings"
                        ? <SettingsPanel />
                        : <MainContent />
                )}
            </Observer>
            <Observer>
                {() => (
                    store.viewMode === "list" ? <Footer /> : null
                )}
            </Observer>
        </div>
    );
}

/* 
* Provides Search Input and Handles Keyboard Navigation 
*/
function ListHeader() {
    const store = useIcdSelectorStore();

    const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
        switch (e.key) {
            case "ArrowDown":
                e.preventDefault();
                store.focusNext();
                break;
            case "ArrowUp":
                e.preventDefault();
                store.focusPrev();
                break;
            case "Enter":
                e.preventDefault();
                store.selectFocused();
                break;
            case "Escape":
                store.resetFocus();
                break;
        }
    }, [store]);

    return (
        <div className="px-4 py-3 flex items-center gap-2" onKeyDown={handleKeyDown}>
            <div className="flex-1">
                <SearchInput
                    placeholder={store.t("selector.searchPlaceholder")}
                    onTextChanged={(query) => store.onSearchQueryChanged(query)}
                />
            </div>
            {store.enableSearchModeChange && (
                <Button
                    variant="secondary"
                    size="icon"
                    onClick={() => store.setViewMode("settings")}
                    title={store.t("settings.title")}
                >
                    <Settings2 className="size-4" />
                </Button>
            )}
        </div>
    );
}

/*
* Search Settings Header Containing Title and Back Button
*/
function SettingsHeader() {
    const store = useIcdSelectorStore();
    return (
        <div className="px-4 py-3 flex items-center gap-3">
            <Button
                variant="ghost"
                size="icon"
                onClick={() => store.setViewMode("list")}
                title={store.t("settings.back")}
            >
                <ArrowLeft className="size-4" />
            </Button>
            <span className="font-medium text-default">
                {store.t("settings.title")}
            </span>
        </div>
    );
}


/* 
* Provides Search Mode Options 
*/
function SettingsPanel() {
    const store = useIcdSelectorStore();
    return (
        <Observer>
            {() => {
                const currentMode = store.searchMode;
                return (
                    <div className="flex-1 overflow-y-auto p-4">
                        <div className="space-y-3">
                            <div className="text-sm font-medium text-secondary">
                                {store.t("settings.searchMode.label")}
                            </div>
                            <SearchModeOption
                                isSelected={currentMode === IcdSearchMode.SIMPLE || currentMode === null}
                                icon={<Zap className="size-4" />}
                                title={store.t("settings.searchMode.standard")}
                                description={store.t("settings.searchMode.standardDesc")}
                                onClick={() => store.setSearchModeAndReload(IcdSearchMode.SIMPLE)}
                            />
                            <SearchModeOption
                                isSelected={currentMode === IcdSearchMode.ADVANCED}
                                icon={<Filter className="size-4" />}
                                title={store.t("settings.searchMode.advanced")}
                                description={store.t("settings.searchMode.advancedDesc")}
                                onClick={() => store.setSearchModeAndReload(IcdSearchMode.ADVANCED)}
                            />
                        </div>
                    </div>
                );
            }}
        </Observer>
    );
}

interface SearchModeOptionProps {
    isSelected: boolean;
    icon: React.ReactNode;
    title: string;
    description: string;
    onClick: () => void;
}

function SearchModeOption({ isSelected, icon, title, description, onClick }: SearchModeOptionProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`
                w-full text-left p-3 rounded-lg border transition-all cursor-pointer
                ${isSelected
                    ? "border-primary bg-primary-50/50 ring-1 ring-primary/20"
                    : "border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50"
                }
            `}
        >
            <div className="flex items-start gap-3">
                <div className={`
                    mt-0.5 p-1.5 rounded-md
                    ${isSelected ? "bg-primary text-white" : "bg-neutral-100 text-neutral-500"}
                `}>
                    {icon}
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                        <span className={`font-medium ${isSelected ? "text-primary-700" : "text-default"}`}>
                            {title}
                        </span>
                        {isSelected && (
                            <Check className="w-4 h-4 text-primary" />
                        )}
                    </div>
                    <p className="text-sm text-secondary mt-0.5">
                        {description}
                    </p>
                </div>
            </div>
        </button>
    );
}

function MainContent() {
    const store = useIcdSelectorStore();

    return (
        <Observer>
            {() => {
                const state = store.queryState;
                switch (state.state) {
                    case DataStatus.INIT:
                    case DataStatus.LOADING:
                        return <ShimmerLoadingState />;
                    case DataStatus.ERROR:
                        return (
                            <ErrorState
                                appError={state.error}
                                onRetry={() => { store.loadResults({ pageNumber: store.pageNumber }) }}
                            />
                        );
                    case DataStatus.LOADED:
                        return <DataView />;
                }
                return null;
            }}
        </Observer>
    );
}

function ErrorState({ appError, onRetry }: { appError: AppError; onRetry: () => void }) {
    const { t } = useTranslation(baseNamespace);

    return (
        <div className="flex-1 flex flex-col justify-center items-center p-6 gap-4">
            <div className="space-y-1 text-center">
                <div className="font-medium text-default">{appError.message}</div>
                {appError.description && (
                    <div className="text-base-m text-secondary">{appError.description}</div>
                )}
            </div>
            <Button size="sm" onClick={onRetry}>
                {t("actions.retry", "Retry")}
            </Button>
        </div>
    );
}

function DataView() {
    const store = useIcdSelectorStore();

    return (
        <Observer>
            {() => {
                const items = store.pagedRes.content;
                const searchQuery = store.searchQuery;
                const focusedIndex = store.focusedIndex;

                if (items.length === 0) {
                    return <EmptyState />;
                }

                return (
                    <div className="flex-1 overflow-y-auto">
                        <table className="w-full text-left border-collapse table-fixed">
                            <tbody>
                                {items.map((item, index) => (
                                    <ListItem
                                        key={item.id}
                                        icdCode={item}
                                        searchQuery={searchQuery}
                                        index={index}
                                        isFocused={index === focusedIndex}
                                        onClick={() => { store.setSelectedValue(item) }}
                                    />
                                ))}
                            </tbody>
                        </table>
                    </div>
                );
            }}
        </Observer>
    );
}

function EmptyState() {
    const store = useIcdSelectorStore();
    const currentMode = store.searchMode;
    const searchQuery = store.searchQuery;
    const icdVersion = store.icdVersion;
    const enableSearchModeChange = store.enableSearchModeChange;

    const canTryAdvanced = enableSearchModeChange && currentMode !== IcdSearchMode.ADVANCED;

    const googleSearchUrl = useMemo(() => {
        const query = `What is ICD ${icdVersion} code for ${searchQuery}`;
        return `https://www.google.com/search?q=${encodeURIComponent(query)}&udm=50`;
    }, [searchQuery, icdVersion]);

    const handleTryAdvanced = () => {
        store.setSearchModeAndReload(IcdSearchMode.ADVANCED);
    };

    const handleSearchGoogle = () => {
        window.open(googleSearchUrl, "_blank", "noopener,noreferrer");
    };

    return (
        <div className="flex-1 flex flex-col justify-center items-center p-6 gap-4 text-center">
            <div className="w-12 h-12 rounded-full bg-neutral-100 flex items-center justify-center">
                <SearchX className="w-6 h-6 text-neutral-400" />
            </div>

            <div className="space-y-1">
                <div className="font-medium text-default">
                    {store.t("selector.emptyState.title")}
                </div>
                <div className="text-sm text-secondary max-w-xs">
                    {store.t("selector.emptyState.description")}
                </div>
            </div>

            <div className="flex flex-col gap-2 w-full max-w-xs">
                {canTryAdvanced && searchQuery.trim() && (
                    <Button
                        variant="primary-outlined"
                        size="sm"
                        onClick={handleTryAdvanced}
                        className="w-full"
                    >
                        <Filter className="w-4 h-4" />
                        {store.t("selector.emptyState.tryAdvanced")}
                    </Button>
                )}

                {searchQuery.trim() && (
                    <Button
                        variant="secondary"
                        size="sm"
                        onClick={handleSearchGoogle}
                        className="w-full"
                    >
                        <ExternalLink className="w-4 h-4" />
                        {store.t("selector.emptyState.searchGoogle", { version: icdVersion })}
                    </Button>
                )}
            </div>
        </div>
    );
}

interface ListItemProps {
    icdCode: IcdCode;
    searchQuery: string;
    index: number;
    isFocused: boolean;
    onClick: () => void;
}

function ListItem({ icdCode, searchQuery, index, isFocused, onClick }: ListItemProps) {
    const rowRef = useRef<HTMLTableRowElement>(null);

    useEffect(() => {
        if (isFocused && rowRef.current) {
            rowRef.current.scrollIntoView({ block: "nearest", behavior: "smooth" });
        }
    }, [isFocused]);

    const isEven = index % 2 === 0;
    const baseRowClasses = isEven ? "bg-surface" : "bg-neutral-50/50";
    const focusClasses = isFocused
        ? "bg-primary-50 border-l-2 border-l-primary"
        : "border-l-2 border-l-transparent";

    return (
        <tr
            ref={rowRef}
            className={`${baseRowClasses} ${focusClasses} hover:bg-primary-50/50 cursor-pointer transition-colors duration-150`}
            onClick={onClick}
            role="option"
            aria-selected={isFocused}
        >
            <td className="align-middle text-sm px-4 py-2.5">
                <HighlightedText text={icdCode.title} highlight={searchQuery} />
            </td>
            <td className="w-px bg-neutral-200/60" aria-hidden="true" />
            <td className="w-24 whitespace-nowrap align-middle text-right pe-4 ps-3">
                <IcdCodeBadge code={icdCode.icdCode} searchQuery={searchQuery} />
            </td>
        </tr>
    );
}

function Footer() {
    return (
        <div className="px-4 py-2 flex justify-between items-center bg-neutral-50">
            <PageRangeInfo />
            <PaginationControls />
        </div>
    );
}

function PageRangeInfo() {
    const store = useIcdSelectorStore();

    return (
        <Observer>
            {() => {
                const pageRange = store.getPageRange();
                if (!pageRange) return <div />;
                return (
                    <div className="text-sm text-secondary">
                        {store.t("selector.rangeInfo", {
                            start: pageRange.start.toLocaleString(),
                            end: pageRange.end.toLocaleString(),
                            total: pageRange.total.toLocaleString()
                        })}
                    </div>
                );
            }}
        </Observer>
    );
}

function PaginationControls() {
    const store = useIcdSelectorStore();

    return (
        <Observer>
            {() => {
                const displayPage = store.pageNumber + 1;
                const totalPages = store.totalPages;
                return (
                    <div>
                        <InputGroup>
                            <InputGroupButton
                                onClick={() => store.loadResults({ pageNumber: store.pageNumber - 1 })}
                                disabled={!store.hasPrevPage}
                                aria-label="Previous page"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </InputGroupButton>

                            <InputGroupText className="px-2 text-sm">
                                {displayPage} / {totalPages}
                            </InputGroupText>

                            <InputGroupButton
                                onClick={() => store.loadResults({ pageNumber: store.pageNumber + 1 })}
                                disabled={!store.hasNextPage}
                                aria-label="Next page"
                            >
                                <ChevronRight className="w-4 h-4" />
                            </InputGroupButton>
                        </InputGroup>
                    </div>
                );
            }}
        </Observer>
    );
}