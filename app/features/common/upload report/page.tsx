import React, { useEffect } from "react";
import { useParams } from "react-router-dom";
import { UploadFileStore } from "./store";
import { UploadFileContext } from "./context";
import { UploadReportView } from "./view";

import { useTranslation } from "react-i18next";
import { patientNamespace } from "@/i18n/namespaces";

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
