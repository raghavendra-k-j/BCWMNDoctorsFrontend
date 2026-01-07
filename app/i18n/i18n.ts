import i18n from 'i18next';
import Backend from 'i18next-http-backend';
import { initReactI18next } from 'react-i18next';
import { commonNamespace } from './namespaces';

i18n
    .use(Backend)
    .use(initReactI18next)
    .init({
        fallbackLng: 'en',
        debug: true,
        defaultNS: commonNamespace,
        interpolation: {
            escapeValue: false
        },
        backend: {
            loadPath: `/locales/{{lng}}/{{ns}}.json?v=${import.meta.env.PACKAGE_VERSION}`
        },
    });

export default i18n;
