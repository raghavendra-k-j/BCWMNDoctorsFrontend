import { createContext, useContext } from 'react';
import { WhatsAppConfigurationStore } from './store';

export const WhatsAppConfigurationContext = createContext<WhatsAppConfigurationStore | null>(null);

export const useWhatsAppConfigurationStore = () => {
  const store = useContext(WhatsAppConfigurationContext);
  if (!store) {
    throw new Error('useWhatsAppConfigurationStore must be used within a WhatsAppConfigurationContext.Provider');
  }
  return store;
};