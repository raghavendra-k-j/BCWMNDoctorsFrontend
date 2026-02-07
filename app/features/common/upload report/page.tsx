import React, { useEffect } from "react";
import { useParams } from "react-router-dom";
import { UploadFileStore } from "./store";
import { UploadFileContext } from "./context";
import { UploadReportView } from "./view";

interface CommonUploadReportPageProps {
    id: string;
    patientId: string;
}

export const CommonUploadReport: React.FC<CommonUploadReportPageProps> = ({ id, patientId }) => {
    const storeRef = React.useRef<UploadFileStore | null>(null);
    if (!storeRef.current) storeRef.current = new UploadFileStore();

    useEffect(() => {
        if (!id) return;
    }, [id]);

    return (
        <UploadFileContext.Provider value={storeRef.current}>
            <UploadReportView id={id} patientId={patientId} />
        </UploadFileContext.Provider>
    );
};
