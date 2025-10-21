import { useRef, useState } from "react";
import { AdminNotificationSettingsEmailContext } from "./context";
import { AdminNotificationSettingsEmailStore } from "./store";
import { Input } from "@/ui/components/input/input";
import { Field, FieldLabel, FieldDescription, FieldGroup } from "@/ui/components/field/field";
import { DataTable, type ColumnDef } from "@/features/shared/components/datatable";
import { Badge } from "@/ui/components/badge/badge";
import { Button } from "@/ui/components/button/button";

export default function AdminNotificationSettingsEmailPage() {
    const storeRef = useRef<AdminNotificationSettingsEmailStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new AdminNotificationSettingsEmailStore();
    }

    return (
        <AdminNotificationSettingsEmailContext.Provider value={storeRef.current}>
            <PageInner />
        </AdminNotificationSettingsEmailContext.Provider>
    );
}

function PageInner() {
    const [activeSection, setActiveSection] = useState("configurations");

    return (
        <div className="flex h-screen">
            {/* Left Sidebar */}
            <div className="w-1/4 bg-gray-100 p-4">
                <h2 className="text-lg font-semibold mb-4">Email Settings</h2>
                <nav className="space-y-2">
                    <Button
                        variant={activeSection === "configurations" ? "default" : "ghost"}
                        className="w-full justify-start"
                        onClick={() => setActiveSection("configurations")}
                    >
                        Configurations
                    </Button>
                    <Button
                        variant={activeSection === "templates" ? "default" : "ghost"}
                        className="w-full justify-start"
                        onClick={() => setActiveSection("templates")}
                    >
                        Templates
                    </Button>
                    <Button
                        variant={activeSection === "usecases" ? "default" : "ghost"}
                        className="w-full justify-start"
                        onClick={() => setActiveSection("usecases")}
                    >
                        Use Cases
                    </Button>
                </nav>
            </div>

            {/* Right Content Area */}
            <div className="w-3/4 p-6">
                {activeSection === "configurations" && <EmailConfigurations />}
                {activeSection === "templates" && <EmailTemplates />}
                {activeSection === "usecases" && <EmailUseCases />}
            </div>
        </div>
    );
}

function EmailConfigurations() {
    return (
        <div>
            <h3 className="text-xl font-semibold mb-4">Email Configurations</h3>
            <form className="space-y-6">
                <FieldGroup>
                    <Field>
                        <FieldLabel>SMTP Host</FieldLabel>
                        <Input placeholder="smtp.example.com" />
                        <FieldDescription>The SMTP server hostname for sending emails</FieldDescription>
                    </Field>

                    <Field>
                        <FieldLabel>SMTP Port</FieldLabel>
                        <Input type="number" placeholder="587" />
                        <FieldDescription>Port number for SMTP connection (usually 587 for TLS)</FieldDescription>
                    </Field>

                    <Field>
                        <FieldLabel>Username</FieldLabel>
                        <Input placeholder="notifications@example.com" />
                        <FieldDescription>SMTP authentication username</FieldDescription>
                    </Field>

                    <Field>
                        <FieldLabel>Password</FieldLabel>
                        <Input type="password" placeholder="••••••••" />
                        <FieldDescription>SMTP authentication password</FieldDescription>
                    </Field>

                    <Field>
                        <FieldLabel>From Name</FieldLabel>
                        <Input placeholder="Acme Notifications" />
                        <FieldDescription>Display name for email sender</FieldDescription>
                    </Field>

                    <Field>
                        <FieldLabel>From Email</FieldLabel>
                        <Input type="email" placeholder="no-reply@example.com" />
                        <FieldDescription>Sender email address</FieldDescription>
                    </Field>

                    <Field>
                        <FieldLabel>Footer (optional)</FieldLabel>
                        <textarea 
                            className="w-full p-2 border border-gray-300 rounded resize-none" 
                            placeholder="You are receiving this email because…" 
                            rows={3}
                        />
                        <FieldDescription>Optional footer text added to all emails</FieldDescription>
                    </Field>
                </FieldGroup>

                <div className="pt-4">
                    <Button type="submit">
                        Save Configuration
                    </Button>
                </div>
            </form>
        </div>
    );
}

function EmailTemplates() {
    const [searchQuery, setSearchQuery] = useState("");

    const templates = [
        { id: 1, name: "Order Created", subject: "We've got your order {{order_id}}", updatedAt: "2025-08-03", system: true },
        { id: 2, name: "Order Shipped", subject: "Your order is on the way 🚚", updatedAt: "2025-07-18", system: false },
        { id: 3, name: "Password Reset", subject: "Reset your password", updatedAt: "2025-09-01", system: false },
    ];

    const filteredTemplates = templates.filter(template =>
        template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.subject.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const columns: ColumnDef<typeof templates[0]>[] = [
        {
            id: "name",
            headerRenderFn: () => "Name",
            cellRenderFn: (template) => (
                <div className="font-medium">{template.name}</div>
            ),
        },
        {
            id: "subject",
            headerRenderFn: () => "Subject",
            cellRenderFn: (template) => (
                <div className="text-sm text-gray-600 truncate max-w-xs">{template.subject}</div>
            ),
        },
        {
            id: "updatedAt",
            headerRenderFn: () => "Updated At",
            cellRenderFn: (template) => (
                <div className="text-sm text-gray-500">{template.updatedAt}</div>
            ),
            width: { kind: "fixed", value: 120, min: 120 },
        },
        {
            id: "type",
            headerRenderFn: () => "Type",
            cellRenderFn: (template) => (
                <Badge variant={template.system ? "secondary" : "default"}>
                    {template.system ? "System" : "Custom"}
                </Badge>
            ),
            width: { kind: "fixed", value: 80, min: 80 },
        },
        {
            id: "actions",
            headerRenderFn: () => "Actions",
            cellRenderFn: (template) => (
                <div className="flex gap-2">
                    <Button variant="ghost" size="sm">
                        Edit
                    </Button>
                    <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700">
                        Delete
                    </Button>
                </div>
            ),
            width: { kind: "fixed", value: 120, min: 120 },
        },
    ];

    return (
        <div className="space-y-4">
            <div className="flex items-end justify-between gap-4">
                <div className="flex-1 min-w-0">
                    <h3 className="text-xl font-semibold mb-2">Email Templates</h3>
                    <Field className="max-w-md">
                        <FieldLabel>Search Templates</FieldLabel>
                        <Input
                            placeholder="Search templates by name or subject..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </Field>
                </div>
                <Button variant="success" className="shrink-0">
                    Add New Template
                </Button>
            </div>

            <DataTable
                columns={columns}
                isInit={() => true}
                isLoading={() => false}
                isError={() => false}
                isLoaded={() => true}
                getError={() => new Error("")}
                getData={() => filteredTemplates}
                errorRenderFn={(error) => (
                    <div className="text-center py-8 text-red-600">
                        Error loading templates: {error.message}
                    </div>
                )}
                emptyRenderFn={() => (
                    <div className="text-center py-8 text-gray-500">
                        No templates found matching your search.
                    </div>
                )}
                striped={true}
            />
        </div>
    );
}

function EmailUseCases() {
    const useCases = [
        { key: "order_created", label: "Order Created", desc: "Notify when a new order is placed.", defaultChannel: "email" },
        { key: "order_shipped", label: "Order Shipped", desc: "Send shipment tracking details.", defaultChannel: "sms" },
        { key: "abandoned_cart", label: "Abandoned Cart", desc: "Remind users about items left behind.", defaultChannel: "email" },
        { key: "password_reset", label: "Password Reset", desc: "Account recovery flow.", defaultChannel: "email" },
        { key: "marketing_digest", label: "Weekly Marketing Digest", desc: "Round-up of offers and updates.", defaultChannel: "whatsapp" },
    ];

    return (
        <div>
            <h3 className="text-xl font-semibold mb-4">Email Use Cases</h3>
            <FieldGroup className="space-y-4">
                {useCases.map(useCase => (
                    <div key={useCase.key} className="border border-gray-300 p-4 rounded-lg hover:border-gray-400 transition-colors">
                        <div className="flex items-center justify-between mb-3">
                            <div>
                                <h4 className="font-medium text-gray-900">{useCase.label}</h4>
                                <p className="text-sm text-gray-600 mt-1">{useCase.desc}</p>
                            </div>
                            <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded-full">
                                Default: {useCase.defaultChannel.toUpperCase()}
                            </span>
                        </div>
                        <div className="flex items-center space-x-4">
                            <label className="flex items-center space-x-2 cursor-pointer">
                                <input type="checkbox" className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500" />
                                <span className="text-sm font-medium">Enabled</span>
                            </label>
                            <div className="flex items-center space-x-2">
                                <label className="text-sm font-medium">Channel:</label>
                                <select className="p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                                    <option value="email">Email</option>
                                    <option value="sms">SMS</option>
                                    <option value="whatsapp">WhatsApp</option>
                                </select>
                            </div>
                            <div className="flex items-center space-x-2">
                                <label className="text-sm font-medium">Template:</label>
                                <select className="p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                                    <option>Choose template</option>
                                    <option>Template 1</option>
                                    <option>Template 2</option>
                                </select>
                            </div>
                        </div>
                    </div>
                ))}
            </FieldGroup>
            <div className="mt-6">
                <Button>
                    Save Changes
                </Button>
            </div>
        </div>
    );
}