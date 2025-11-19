"use client"

import React, { useEffect, useRef, useState } from "react"
import { Observer } from "mobx-react-lite"
import { WomanProfileStore } from "./store"
import { WomanProfileContext } from "./context"
import { useSessionStore } from "@/features/session/context"
import { AdminNavTabs, AdminNavTabsList, AdminNavTabsTrigger } from "@/features/shared/components/navigation/admin-nav-tabs"
import { Outlet } from "react-router"

export default function WomanProfilePage() {
  const storeRef = useRef<WomanProfileStore | null>(null)
  if (!storeRef.current) storeRef.current = new WomanProfileStore()
  const store = storeRef.current

  const sessionStore = useSessionStore()
  const patientId = sessionStore.patientUser.id.toString()

  useEffect(() => {
    store.fetchWomanProfile(patientId)
  }, [store, patientId])

  return (
    <WomanProfileContext.Provider value={storeRef.current}>
      <Observer>
        {() => {
          if (store.loading) return <div>Loading...</div>
          if (store.error || !store.woman) return <div>Unable to load profile</div>

          return (
            <div className="w-full h-full bg-slate-50 flex flex-col">
              <AdminNavTabs>
                <AdminNavTabsList>
                  <AdminNavTabsTrigger to="overview">Profile</AdminNavTabsTrigger>
                  <AdminNavTabsTrigger to="medical-history">Medical History</AdminNavTabsTrigger>
                </AdminNavTabsList>
              </AdminNavTabs>

              <main className="flex-1 overflow-y-auto">
                <div className="max-w-6xl mx-auto px-4 py-6">
                  <Outlet />
                </div>
              </main>
            </div>
          )
        }}
      </Observer>
    </WomanProfileContext.Provider>
  )
}
