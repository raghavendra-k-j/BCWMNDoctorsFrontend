// features/admin/whatsapp-templates/WhatsappMessageEdit.tsx
import React, { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Observer } from "mobx-react-lite";
import { Eye, ChevronDown } from "lucide-react";
import { WhatsappEditStore } from "./whatsapptemplateedit_store";
import { WhatsappEditContext } from "./whatsapptemplateedit_context";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { Textarea } from "@/ui/components/textarea";
import { Label } from "@/ui/components/label";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/ui/components/dropdown-menu";
import {
  WhatsappUseCases,
  WhatsappStatuses,
} from "@/domain/whatsapp/models/whatsapp-model";
import {
  adminNotificationswhattsappTemplatesRoute
} from "@/features/shared/routes/admin-routes";

export default function WhatsappMessageEdit() {
  const { templateId } = useParams<{ templateId: string }>();
  const navigate = useNavigate();
  const store = React.useMemo(() => new WhatsappEditStore(templateId || null), [templateId]);

  useEffect(() => {
    store.loadTemplate();
  }, [templateId]);

  return (
    <WhatsappEditContext.Provider value={store}>
      <Observer>
        {() => (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const success = await store.save();
              if (success) navigate(adminNotificationswhattsappTemplatesRoute);
            }}
            className="h-full flex flex-col w-full"
          >
            <AdminHeaderContainer>
              <AdminPageTitle title="Edit WhatsApp Template" />
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    if (store.validateForm?.()) store.previewTemplate();
                  }}
                  disabled={store.isLoading}
                >
                  <Eye className="w-4 h-4 mr-2" />
                  Preview
                </Button>
                <SaveButton
                  text={store.isLoading ? "Saving..." : "Save"}
                  type="submit"
                  loading={store.isLoading}
                  disabled={store.isLoading}
                />
              </div>
            </AdminHeaderContainer>

            <AdminScrollableContainer className="flex-1 p-6">
              <div className="bg-surface shadow-sm rounded-lg p-6 space-y-6 w-full">
                {store.isLoading ? (
                  <p className="text-center text-gray-500">Loading template...</p>
                ) : (
                  <>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Use Case */}
                      <div>
                        <Label>
                          Use Case <span className="text-destructive">*</span>
                        </Label>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              type="button"
                              variant="outline"
                              className="w-full justify-between"
                            >
                              {store.useCase
                                ? WhatsappUseCases.find(
                                    (uc) => uc.value === store.useCase
                                  )?.label
                                : "Select use case"}
                              <ChevronDown className="w-4 h-4 ml-2 opacity-60" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent>
                            {WhatsappUseCases.map((uc) => (
                              <DropdownMenuItem
                                key={uc.value}
                                onClick={() => store.setField("useCase", uc.value)}
                              >
                                {uc.label}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                        {store.errors.useCase && (
                          <p className="text-sm text-destructive mt-1">
                            {store.errors.useCase}
                          </p>
                        )}
                      </div>

                      {/* Status */}
                      <div>
                        <Label>
                          Status <span className="text-destructive">*</span>
                        </Label>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              type="button"
                              variant="outline"
                              className="w-full justify-between"
                            >
                              {store.status
                                ? WhatsappStatuses.find(
                                    (s) => s.value === store.status
                                  )?.label
                                : "Select status"}
                              <ChevronDown className="w-4 h-4 ml-2 opacity-60" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent>
                            {WhatsappStatuses.map((s) => (
                              <DropdownMenuItem
                                key={s.value}
                                onClick={() => store.setField("status", s.value)}
                              >
                                {s.label}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                        {store.errors.status && (
                          <p className="text-sm text-destructive mt-1">
                            {store.errors.status}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Variables */}
                    <div>
                      <Label>Variables</Label>
                      <Input
                        name="customVariables"
                        value={store.customVariables}
                        onChange={(e) =>
                          store.setField("customVariables", e.target.value)
                        }
                        placeholder="Enter variables like {{name}}, {{date}} separated by commas"
                      />
                      <p className="text-sm text-muted-foreground mt-1">
                        Example: {"{{patient_name}}, {{appointment_date}}"}
                      </p>
                    </div>

                    {/* Message */}
                    <div>
                      <Label>
                        Message <span className="text-destructive">*</span>
                      </Label>
                      <Textarea
                        name="message"
                        value={store.message}
                        onChange={(e) => store.setField("message", e.target.value)}
                        onBlur={(e) => store.blurField("message", e.target.value)}
                        placeholder="Enter WhatsApp message"
                      />
                      {store.errors.message && (
                        <p className="text-sm text-destructive mt-1">
                          {store.errors.message}
                        </p>
                      )}
                    </div>
                  </>
                )}
              </div>
            </AdminScrollableContainer>

            {/* Preview Modal */}
            {store.isPreviewOpen && (
              <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
                <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-5xl">
                  <h2 className="text-lg font-semibold mb-3">WhatsApp Preview</h2>
                  <div className="text-gray-700 whitespace-pre-wrap border p-4 rounded-md bg-gray-50">
                    {store.message}
                  </div>
                  <div className="mt-6 flex justify-end">
                    <Button onClick={() => store.closePreview()} variant="outline">
                      Close
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </form>
        )}
      </Observer>
    </WhatsappEditContext.Provider>
  );
}
