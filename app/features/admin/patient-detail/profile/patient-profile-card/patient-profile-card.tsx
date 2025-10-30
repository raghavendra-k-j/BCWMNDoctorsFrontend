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
          <div className="grid grid-cols-1 lg:grid-cols-10 p-4 items-center">
            <div className="flex justify-center lg:justify-start">
              <div className="bg-blue-100 p-4 rounded-full">
                <User className="text-blue-600 w-8 h-8" />
              </div>
            </div>

            <div className="lg:col-span-9 flex flex-col gap-3">
              <div className="text-xl font-bold">
                {store.name}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 text-sm">
                <div>
                  <span className="text-sm font-medium text-secondary">Age:</span>{" "}
                  <span className="text-base">
                    {store.age} yrs
                  </span>
                </div>

                <div>
                  <span className="text-sm font-medium text-secondary">Mobile:</span>{" "}
                  <span className="text-base">
                    {store.mobile}
                  </span>
                </div>

                <div>
                  <span className="text-sm font-medium text-secondary">Scan EDD:</span>{" "}
                  <span className="text-base">
                    {store.scanEDD}
                  </span>
                </div>

                <div>
                  <span className="text-sm font-medium text-secondary">Gest Age:</span>{" "}
                  <span className="text-base">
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
