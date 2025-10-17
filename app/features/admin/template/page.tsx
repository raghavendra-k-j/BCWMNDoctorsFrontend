import { useRef } from "react";
import { observer } from "mobx-react-lite";
import { TemplateContext, useTemplateStore } from "./context";
import { TemplateStore } from "./store";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/components/card/card";
import { Button } from "@/ui/components/button/button";
import { Textarea } from "@/ui/components/textarea/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/components/select/select";
import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";

export default function TemplatePage() {
    const storeRef = useRef<TemplateStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new TemplateStore();
    }

    return (
        <TemplateContext.Provider value={storeRef.current}>
            <AdminScrollableContainer>
                <PageInner />
            </AdminScrollableContainer>
        </TemplateContext.Provider>
    );
}

const PageInner = observer(() => {
    const store = useTemplateStore();
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const handleInsertVariable = (variable: string) => {
        if (textareaRef.current) {
            const cursorPosition = textareaRef.current.selectionStart;
            store.insertVariable(variable, cursorPosition);
            // After inserting, set focus back and position cursor after the inserted text
            setTimeout(() => {
                if (textareaRef.current) {
                    textareaRef.current.focus();
                    textareaRef.current.setSelectionRange(cursorPosition + `{{${variable}}}`.length, cursorPosition + `{{${variable}}}`.length);
                }
            }, 0);
        }
    };

    return (
        <div className="p-6 space-y-6">
            <h1 className="text-2xl font-bold">Email Template Management</h1>
            <p className="text-muted-foreground">
                Select a template and edit it by inserting variables.
            </p>

            {/* Template Selector */}
            <Card>
                <CardHeader>
                    <CardTitle>Select Template</CardTitle>
                </CardHeader>
                <CardContent>
                    <Select
                        value={store.selectedTemplateId || ""}
                        onValueChange={(value) => store.selectTemplate(value)}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Choose a template" />
                        </SelectTrigger>
                        <SelectContent>
                            {store.templates.map((template) => (
                                <SelectItem key={template.id} value={template.id}>
                                    {template.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </CardContent>
            </Card>

            {/* Template Editor */}
            {store.selectedTemplate && (
                <Card>
                    <CardHeader>
                        <CardTitle>Edit {store.selectedTemplate.name}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {/* Available Variables */}
                        <div>
                            <label className="block text-sm font-medium mb-2">Available Variables</label>
                            <div className="flex flex-wrap gap-2">
                                {store.availableVariables.map((variable) => (
                                    <Button
                                        key={variable.key}
                                        onClick={() => handleInsertVariable(variable.key)}
                                        variant="outline"
                                        size="sm"
                                        title={`Insert {{${variable.key}}} - ${variable.friendlyName}`}
                                    >
                                        {variable.friendlyName}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        {/* Template Editor */}
                        <div>
                            <label className="block text-sm font-medium mb-2">Template Editor</label>
                            <Textarea
                                ref={textareaRef}
                                value={store.editedTemplate}
                                onChange={(e) => store.updateEditedTemplate(e.target.value)}
                                rows={10}
                                className="font-mono text-sm"
                                placeholder="Edit the template here. Click on variables above to insert them. Variables appear as {{variable}} and can be deleted by selecting and pressing backspace/delete."
                            />
                        </div>

                        {/* Live Preview */}
                        <div>
                            <label className="block text-sm font-medium mb-2">Live Preview (with sample data)</label>
                            <Textarea
                                value={store.preview}
                                readOnly
                                rows={10}
                                className="font-mono text-sm bg-muted"
                            />
                        </div>
                    </CardContent>
                </Card>
            )}
        </div>
    );
});