import React, { useEffect } from "react";
import { UploadFileContext } from "./context";
import { UploadFileStore } from "./store";
import { UploadReportView } from "./view";

import { patientNamespace } from "@/i18n/namespaces";
import { useTranslation } from "react-i18next";

interface CommonUploadReportPageProps {
    id: string;
    patientId: string;
}

export const CommonUploadReport: React.FC<CommonUploadReportPageProps> = ({ id, patientId }) => {
    const { t } = useTranslation([patientNamespace]);
    const storeRef = React.useRef<UploadFileStore | null>(null);
    if (!storeRef.current) storeRef.current = new UploadFileStore(t);

    useEffect(() => {
        if (storeRef.current) {
            storeRef.current.setT(t);
        }
    }, [t]);

    return (
        <UploadFileContext.Provider value={storeRef.current!}>
            <UploadReportView id={id} patientId={patientId} />
        </UploadFileContext.Provider>
    );
};
