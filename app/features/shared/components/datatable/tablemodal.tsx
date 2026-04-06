import { createContext, useContext, useRef, type ReactNode } from "react";
import { Observer } from "mobx-react-lite";
import { makeObservable, observable, action } from "mobx";
import { XIcon } from "lucide-react";
import { TooltipView } from "@/ui/components/tooltip";

// ============================================================================
// CONTEXT & STORE
// ============================================================================

export interface ITableModalStore {
    modalData: { title: string; content: string } | null;
    openModal: (title: string, content: string) => void;
    closeModal: () => void;
}

class TableModalStore implements ITableModalStore {
    modalData: { title: string; content: string } | null = null;

    openModal(title: string, content: string) {
        this.modalData = { title, content };
    }

    closeModal() {
        this.modalData = null;
    }
}

const TableModalContext = createContext<ITableModalStore | null>(null);

export function useTableModal(): ITableModalStore {
    const context = useContext(TableModalContext);
    if (!context) {
        throw new Error("useTableModal must be used within TableModalProvider");
    }
    return context;
}

// ============================================================================
// PROVIDER
// ============================================================================

export function TableModalProvider({ children }: { children: ReactNode }) {
    const storeRef = useRef<ITableModalStore | null>(null);

    if (!storeRef.current) {
        class ObservableStore extends TableModalStore {
            constructor() {
                super();
                makeObservable(this, {
                    modalData: observable,
                    openModal: action,
                    closeModal: action,
                });
            }
        }
        storeRef.current = new ObservableStore();
    }

    const store = storeRef.current;

    return (
        <TableModalContext.Provider value={store}>
            <Observer>
                {() => (
                    <>
                        {children}
                        {store.modalData && (
                            <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
                                <div className="bg-white rounded-xl shadow-lg w-full max-w-md flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
                                    <div className="px-6 pt-6 pb-3 flex items-center justify-between">
                                        <h2 className="text-lg font-bold">
                                            {store.modalData.title}
                                        </h2>
                                        <TooltipView
                                            content="Close"
                                            trigger={
                                                <button
                                                    onClick={() => store.closeModal()}
                                                    className="text-gray-400 hover:text-red-600 hover:bg-red-50 rounded cursor-pointer transition-colors p-1 ml-4 shrink-0" aria-label="Close modal"
                                                >
                                                    <XIcon className="h-5 w-5" />
                                                </button>
                                            }
                                        />
                                    </div>
                                    <div className="border-b border-gray-200"></div>
                                    <div className="overflow-y-auto flex-1 px-6 pt-4 pr-2 pb-6">
                                        <p className="text-gray-700 whitespace-pre-wrap break-words leading-relaxed">
                                            {store.modalData.content}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </Observer>
        </TableModalContext.Provider >
    );
}

// ============================================================================
// TRUNCATED CELL
// ============================================================================

interface TruncatedCellProps {
    text: string;
    maxLength?: number;
    title?: string;
}

export function TruncatedCell({ text, maxLength = 20, title = "Details" }: TruncatedCellProps) {
    const modalStore = useTableModal();

    if (!text) return <span>-</span>;

    const needsTruncation = maxLength && text.length > maxLength;
    const displayText = needsTruncation ? text.substring(0, maxLength) : text;

    if (!needsTruncation) {
        return (
            <span className="truncate" title={text}>
                {text}
            </span>
        );
    }

    return (
        <span className="truncate">
            <span title={text}>
                {displayText}
            </span>
            <span
                className="ml-1 text-blue-600 text-sm hover:text-blue-800 hover:underline cursor-pointer transition-colors"
                onClick={(e) => {
                    e.stopPropagation();
                    modalStore.openModal(title, text);
                }}
            >
                ...more
            </span>
        </span>
    );
}