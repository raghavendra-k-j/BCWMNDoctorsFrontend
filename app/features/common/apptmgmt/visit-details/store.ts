import type { ApptVisitInfo } from "@/domain/appt/models/appt-visit-info";
import type { TFunction } from "i18next";

export class VisitDetailsStore {
    t: TFunction;
    visitInfo: ApptVisitInfo | null;
    onClose: () => void;

    constructor(props: {
        t: TFunction;
        visitInfo: ApptVisitInfo | null;
        onClose: () => void;
    }) {
        this.t = props.t;
        this.visitInfo = props.visitInfo;
        this.onClose = props.onClose;
    }
}
