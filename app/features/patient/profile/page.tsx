import React, { useEffect, useRef } from "react"
import { Observer } from "mobx-react-lite"
import { WomanProfileStore } from "./store"
import { WomanProfileContext } from "./context"
import { useSessionStore } from "@/features/session/context"
import { AdminNavTabs, AdminNavTabsList, AdminNavTabsTrigger } from "@/features/shared/components/navigation/admin-nav-tabs"
import { Outlet, useLocation, useNavigate } from "react-router"

export default function WomanProfilePage() {
  const storeRef = useRef<WomanProfileStore | null>(null)
  if (!storeRef.current) storeRef.current = new WomanProfileStore()
  const store = storeRef.current

  const sessionStore = useSessionStore()
  const patientId = sessionStore.patientUser.userId.toString()
  
  const location = useLocation()
  const navigate = useNavigate()

  // Fetch profile data when component mounts
  useEffect(() => {
    store.fetchWomanProfile(patientId)
  }, [store, patientId])

  // Redirect to overview tab if we're on the base profile route
  useEffect(() => {
    if (location.pathname === '/patient/profile' || location.pathname === '/patient/profile/') {
      navigate('overview', { replace: true })
    }
  }, [location.pathname, navigate])

  return (
    <WomanProfileContext.Provider value={storeRef.current}>
      <Observer>
        {() => {
          if (store.loading) {
            return (
              <div className="w-full h-full flex items-center justify-center">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading profile...</p>
                </div>
              </div>
            )
          }

          if (store.error || !store.woman) {
            return (
              <div className="w-full h-full flex items-center justify-center">
                <div className="text-center">
                  <p className="text-red-600 text-lg mb-2">Unable to load profile</p>
                  <p className="text-gray-600">{store.error || 'Profile data not found'}</p>
                </div>
              </div>
            )
          }

          return (
            <div className="w-full h-full bg-slate-50 flex flex-col">
              <div className="bg-white">
                <div className="max-w-6xl mx-auto px-4">
                  <AdminNavTabs>
                    <AdminNavTabsList>
                      <AdminNavTabsTrigger to="overview">Profile</AdminNavTabsTrigger>
                      <AdminNavTabsTrigger to="medical-history">Medical History</AdminNavTabsTrigger>
                      <AdminNavTabsTrigger to="obstetric-history">Obstetric History</AdminNavTabsTrigger>
                    </AdminNavTabsList>
                  </AdminNavTabs>
                </div>
              </div>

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