import { createContext, useContext } from 'react';
import type { PastHistoryStore } from './store';

export const PastHistoryContext = createContext<PastHistoryStore | null>(null);

export function usePastHistoryStore(): PastHistoryStore {
    const store = useContext(PastHistoryContext);
    if (!store) {
        throw new Error('usePastHistoryStore must be used within PastHistoryContext.Provider');
    }
    return store;
}
