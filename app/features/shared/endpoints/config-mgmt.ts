// Config management endpoints
// Base URL: /configs
export const loadConfigsEndpoint = 'dev/api/configs';
export const loadConfigsByGroupEndpoint = (group: string) => `dev/api/configs/group/${group}`;
export const getConfigByKeyEndpoint = (configKey: string) => `dev/api/configs/key/${configKey}`;
export const createConfigEndpoint = 'dev/api/configs';
export const updateConfigEndpoint = (configId: number) => `dev/api/configs/${configId}`;
export const saveConfigsBatchEndpoint = 'dev/api/configs/batch';
export const deleteConfigByIdEndpoint = (configId: number) => `dev/api/configs/${configId}`;
export const deleteConfigByKeyEndpoint = (configKey: string) => `dev/api/configs/key/${configKey}`;
