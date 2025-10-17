import { AppError } from "@/core/error/app-error"
import { SaveButton } from "@/features/shared/components/button/save-button"
import { EasyRetriableErrorState } from "@/features/shared/components/states/easy-retriable-error-state"
import { Button } from "@/ui/components/button"
import { Center } from "@/ui/components/center"
import { Spinner } from "@/ui/components/spinner"
import { Observer } from "mobx-react-lite"
import { createContext, useContext, useRef } from "react"
import { ProfilePhotoSection } from "../components/profile-photo-section"
import { ProfileEditForm } from "../components/profile-edit-form"
import { PhotoUploadDialog } from "../components/photo-upload-dialog"
import { AdminUserProfileEditStore } from "../stores/edit-store"
import { useAdminUserProfileStore } from "../contexts/profile-context"

const AdminUserProfileEditContext = createContext<AdminUserProfileEditStore | null>(null)

const useAdminUserProfileEditStore = () => {
  const store = useContext(AdminUserProfileEditContext)
  if (!store) {
    throw new Error("useAdminUserProfileEditStore must be used within a AdminUserProfileEditContext.Provider")
  }
  return store
}

export function ProfileEditView() {
  const parentStore = useAdminUserProfileStore()
  const storeRef = useRef<AdminUserProfileEditStore | null>(null)
  if (!storeRef.current) {
    storeRef.current = new AdminUserProfileEditStore({ parentStore })
  }
  return (
    <AdminUserProfileEditContext.Provider value={storeRef.current}>
      <EditInner />
    </AdminUserProfileEditContext.Provider>
  )
}

function EditInner() {
  const store = useAdminUserProfileEditStore()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    store.submitForm()
  }

  const handleCancel = () => {
    store.parentStore.exitEditMode()
  }

  return (
    <Observer>
      {() => {
        if (store.initLoadState.isLoaded) {
          return (
            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto">
              <div className="flex justify-end gap-2 mb-4">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCancel}
                  disabled={store.submitState.isLoading}
                >
                  Cancel
                </Button>
                <SaveButton
                  text={store.submitState.isLoading ? "Saving..." : "Save Changes"}
                  type="submit"
                  loading={store.submitState.isLoading}
                  disabled={store.submitState.isLoading}
                />
              </div>
              <EditFormContent />
            </form>
          )
        }
        else if (store.initLoadState.isError) {
          const appError = AppError.fromAny(store.initLoadState.error)
          return (
            <div className="p-6">
              <EasyRetriableErrorState
                error={appError}
                onClickRetry={() => store.loadData()}
              />
            </div>
          )
        }
        return (
          <div className="p-6">
            <Center><Spinner /></Center>
          </div>
        )
      }}
    </Observer>
  )
}

function EditFormContent() {
  const store = useAdminUserProfileEditStore()

  return (
    <Observer>
      {() => (
        <>
          <ProfilePhotoSection
            profileUrl={store.userDetail.profileUrl}
            firstName={store.userDetail.firstName}
            lastName={store.userDetail.lastName}
            onChangePhoto={() => store.openPhotoUploadDialog()}
          />

          <PhotoUploadDialog
            open={store.isPhotoUploadDialogOpen}
            onOpenChange={(open) => {
              if (!open) {
                store.closePhotoUploadDialog()
              }
            }}
            onUpload={async (blob) => await store.uploadPhoto(blob)}
            currentPhotoUrl={store.userDetail.profileUrl}
          />

          <ProfileEditForm store={store} />
        </>
      )}
    </Observer>
  )
}
