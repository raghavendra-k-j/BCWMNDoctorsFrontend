import { observer } from "mobx-react-lite";
import { usePatientDetailsStore, PatientDetailsProvider } from "./context";

function PatientProfileCardInner() {
  const store = usePatientDetailsStore();

  return (
    <div className="flex items-center gap-4 text-base text-right">
      {/* <span className="font-bold text-lg">{store.name || "-"}</span> */}

      <span className="text-muted-foreground">|</span>

      <span>
        <span className="text-sm text-secondary">Age:</span>{" "}
        <span className="text-sm text-default"> {store.age ? `${store.age} yrs` : "-"}</span>
      </span>

      <span className="text-muted-foreground">|</span>

      <span>
        <span className="text-sm text-secondary">Mobile:</span>{" "}
        <span className="text-sm text-default"> {store.mobile || "-"} </span>
      </span>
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
