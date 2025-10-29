import {
  DetailPanelCard,
  DetailPanelContent,
} from "@/features/shared/components/card/detail-panel-card";
import { User } from "lucide-react";
import { observer } from "mobx-react-lite";
import { usePatientDetailsStore, PatientDetailsProvider } from "./context";

function PatientProfileCardInner() {
  const store = usePatientDetailsStore();
  return (
    <div>
      <DetailPanelCard>
        <DetailPanelContent>
          <div className="grid grid-cols-1 lg:grid-cols-10 gap-4 p-4">
            <div className="flex-shrink-0 flex justify-center md:justify-start p-4">
              <User />
            </div>

            <div className="flex-1 min-w-0 flex flex-col gap-3">
              {/* === First line: Name === */}
              <div className="text-lg font-bold text-strong">{store.name}</div>

              {/* === Second line: Other details === */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-tertiary whitespace-nowrap">
                <div className="flex items-center gap-x-2">
                  <span className="font-semibold text-strong">Age:</span>
                  <span className="text-secondary font-semibold">
                    {store.age} yrs
                  </span>
                </div>

                <div className="flex items-center gap-x-2">
                  <span className="font-semibold text-strong">Mobile:</span>
                  <span className="text-secondary font-semibold">
                    {store.mobile}
                  </span>
                </div>

                <div className="flex items-center gap-x-2">
                  <span className="font-semibold text-strong">Scan EDD:</span>
                  <span className="text-secondary font-semibold">
                    {store.scanEDD}
                  </span>
                </div>

                <div className="flex items-center gap-x-2">
                  <span className="font-semibold text-strong">Gest Age:</span>
                  <span className="text-secondary font-semibold">
                    {store.gestAge}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </DetailPanelContent>
      </DetailPanelCard>
    </div>
  );
}

function PatientProfileCard() {
  return (
    <PatientDetailsProvider>
      <PatientProfileCardInner />
    </PatientDetailsProvider>
  );
}

export default observer(PatientProfileCard);
