import { AppError } from "@/core/error/app-error";
import { EmailTemplateStatus } from "@/domain/common/models/email-template-status";
import { EmailTemplateUseCase } from "@/domain/common/models/email-template-use-case";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { SaveButton } from "@/features/shared/components/button/save-button";
import { EasyRetriableErrorState } from "@/features/shared/components/states/easy-retriable-error-state";
import { Button } from "@/ui/components/button";
import { Center } from "@/ui/components/center";
import { SelectField } from "@/ui/components/select-field";
import { Spinner } from "@/ui/components/spinner";
import { TextField } from "@/ui/components/text-field";
import { Textarea } from "@/ui/components/textarea";
import { RichTextEditor } from "@/ui/components/html-editor/rich-text-editor";
import { Mail, Eye } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useRef, useState } from "react";
import { EmailTemplatePreviewDialog } from "@/features/new-template/email-template-preview-dialog";
import { useNavigate, useParams } from "react-router";
import { AdminUpsertEmailTemplateContext, useAdminUpsertEmailTemplateStore } from "./context";
import { AdminUpsertEmailTemplateStore } from "./store";

export default function AdminUpsertEmailTemplatePage() {
    const navigate = useNavigate();
    const params = useParams();
    const templateId = params.id ? parseInt(params.id) : undefined;
    
    const storeRef = useRef<AdminUpsertEmailTemplateStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new AdminUpsertEmailTemplateStore({
            navigate: navigate,
            templateId: templateId,
        });
    }
    return (
        <AdminUpsertEmailTemplateContext.Provider value={storeRef.current}>
            <PageInner />
        </AdminUpsertEmailTemplateContext.Provider>
    );
}

function PageInner() {
    const store = useAdminUpsertEmailTemplateStore();
    const [previewOpen, setPreviewOpen] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        store.submitForm();
    };

    return (
        <AdminFixedMain asChild>
            <form onSubmit={handleSubmit}>
                <AdminHeaderContainer>
                    <AdminPageTitle 
                        title={store.isEditMode ? "Edit Email Template" : "New Email Template"} 
                        icon={Mail} 
                    />
                    <div className="flex items-center gap-3">
                        <Observer>
                            {() => (
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setPreviewOpen(true)}
                                    disabled={store.submitState.isLoading}
                                >
                                    <Eye className="w-4 h-4 mr-2" />
                                    Preview
                                </Button>
                            )}
                        </Observer>
                        <Observer>
                            {() => (
                                <SaveButton
                                    text={store.submitState.isLoading ? "Saving..." : "Save"}
                                    type="submit"
                                    loading={store.submitState.isLoading}
                                    disabled={store.submitState.isLoading}
                                />
                            )}
                        </Observer>
                    </div>
                </AdminHeaderContainer>
                <AdminScrollableContainer className="p-6">
                    <Observer>
                        {() => {
                            if (store.initLoadState.isLoaded) {
                                return <TemplateForm />;
                            }
                            else if (store.initLoadState.isError) {
                                const appError = AppError.fromAny(store.initLoadState.error);
                                return (
                                    <EasyRetriableErrorState
                                        error={appError}
                                        onClickRetry={() => store.loadTemplateData()}
                                    />
                                );
                            }
                            return (<Center><Spinner /></Center>);
                        }}
                    </Observer>
                </AdminScrollableContainer>
                <EmailTemplatePreviewDialog
                    open={previewOpen}
                    onClose={() => setPreviewOpen(false)}
                    useCase={store.useCase.value?.label || ""}
                    status={store.status.value?.value || ""}
                    subject={store.subject.value || ""}
                    body={store.body.value || ""}
                />
            </form>
        </AdminFixedMain>
    );
}

function TemplateForm() {
    const store = useAdminUpsertEmailTemplateStore();
    
    return (
        <>
            <div className="bg-surface shadow-sm p-6 rounded space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <SelectField
                        label="Use Case"
                        required
                        field={store.useCase}
                        placeholder="Select use case"
                        options={EmailTemplateUseCase.list}
                        valueGetter={(v: EmailTemplateUseCase | null) => v?.value || ""}
                        valueSetter={(value: string) => 
                            value === "" ? null : EmailTemplateUseCase.fromValue(value)
                        }
                        optionValueGetter={(u: EmailTemplateUseCase) => u.value}
                        optionLabelGetter={(u: EmailTemplateUseCase) => u.label}
                        clearable={true}
                    />
                    <SelectField
                        label="Status"
                        required
                        field={store.status}
                        placeholder="Select status"
                        options={EmailTemplateStatus.list}
                        valueGetter={(s: EmailTemplateStatus | null) => s?.value || ""}
                        valueSetter={(value: string) => 
                            value === "" ? null : EmailTemplateStatus.fromValue(value)
                        }
                        optionValueGetter={(s: EmailTemplateStatus) => s.value}
                        optionLabelGetter={(s: EmailTemplateStatus) => s.label}
                        clearable={true}
                    />
                </div>

                <TextField
                    label="Subject"
                    required
                    field={store.subject}
                    placeholder="Enter email subject"
                />

                                {/* VARIABLES SECTION - reads computed availableVariables from the store */}
                                <Observer>
                                    {() => {
                                        const variables = store.availableVariables;
                                        if (!variables || variables.length === 0) return null;
                                        return (
                                            <div className="bg-muted/30 border rounded p-4">
                                                <h4 className="text-sm font-semibold mb-2">Variables</h4>
                                                <div className="flex flex-wrap gap-2">
                                                    {variables.map((variable, idx) => (
                                                        <span key={idx} className="px-2 py-1 bg-background border rounded text-sm font-mono">
                                                            {"{{" + variable + "}}"}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        );
                                    }}
                                </Observer>

                <div>
                    <label className="block text-sm font-medium mb-2">
                        Body (HTML) <span className="text-destructive">*</span>
                    </label>
                    <Observer>
  {() => (
    <RichTextEditor
      content={store.body.value}
      onChange={(html) => store.body.set(html)}
    />
  )}
</Observer>
                    <Observer>
                        {() => (
                            store.body.error ? (
                                <p className="text-sm text-destructive mt-1">{store.body.error}</p>
                            ) : null
                        )}
                    </Observer>
                    <p className="text-sm text-muted-foreground mt-2">
                        Available placeholders: {"{{"} user_name {"}}"},  {"{{"} date {"}}"},  {"{{"} time {"}}"},  {"{{"} reset_link {"}}"}, etc.
                    </p>
                </div>
            </div>

            <div className="bg-accent/10 border border-accent/20 rounded p-4 mt-6">
                <h3 className="font-semibold mb-2">Notes:</h3>
                <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                    <li>Use HTML tags for formatting the email body</li>
                    <li>Placeholders like {"{{"} user_name {"}}"} will be replaced with actual values</li>
                    <li>Only one template per use case can be active at a time</li>
                    <li>Preview the template before saving to see how it will look</li>
                </ul>
            </div>
        </>
    );
}
