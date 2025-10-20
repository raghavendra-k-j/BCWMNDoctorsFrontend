import { createContext, useContext } from 'react';
import { SMSConfigurationStore } from './store';

export const SMSConfigurationContext = createContext<SMSConfigurationStore | null>(null);

export const useSMSConfigurationStore = () => {
  const store = useContext(SMSConfigurationContext);
  if (!store) {
    throw new Error('useSMSConfigurationStore must be used within a SMSConfigurationContext.Provider');
  }
  return store;
};