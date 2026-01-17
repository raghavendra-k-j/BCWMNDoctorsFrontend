"use client";

import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { baseNamespace } from "@/i18n/namespaces";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { DoctorFeeListStore } from "./store";
import { DoctorFeeListContext } from "./context";
import { DoctorFeeHeader } from "./header";
import { DoctorFeeTable } from "./table";

export default function DoctorFeeListPage() {
  const { t } = useTranslation([baseNamespace]);
  const storeRef = useRef<DoctorFeeListStore | null>(null);

  if (!storeRef.current) {
    storeRef.current = new DoctorFeeListStore({ t });
  }

  const store = storeRef.current;

  useEffect(() => {
    if (store.listState.isInit) {
      store.loadFees();
    }
  }, [store]);

  return (
    <DoctorFeeListContext.Provider value={store}>
      <AdminFixedMain>
        <DoctorFeeHeader />
        <DoctorFeeTable />
      </AdminFixedMain>
    </DoctorFeeListContext.Provider>
  );
}
