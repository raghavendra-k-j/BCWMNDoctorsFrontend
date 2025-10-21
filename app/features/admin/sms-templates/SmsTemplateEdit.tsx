import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSmsTemplateStore } from "./context";
import { SmsUseCases, SmsStatuses } from "./store";
import { Button } from "@/ui/components/button";
import { Label } from "@/ui/components/label";
import { SelectList, SelectListItem } from "@/ui/components/select-list";

export default function SmsTemplateEdit() {
  const { id } = useParams<{ id: string }>();
  const store = useSmsTemplateStore();
  const navigate = useNavigate();

  const template = store.templatesList.find((t) => t.id === Number(id));

  const [useCase, setUseCase] = useState(template?.useCase || null);
  const [message, setMessage] = useState(template?.message || "");
  const [status, setStatus] = useState(template?.status || SmsStatuses[0]);
  const [preview, setPreview] = useState(false);

  useEffect(() => {
    if (!template) {
      console.warn("Template not found, redirecting...");
      navigate("/sms-templates");
    }
  }, [template]);

  const handleSave = () => {
    console.log("Edit SMS Template", { id, useCase, message, status });
    navigate("/sms-templates");
  };

  return (
    <div className="p-6 bg-white rounded-xl shadow-md w-full max-w-lg mx-auto mt-6">
      <h2 className="text-xl font-semibold mb-4">Edit SMS Template</h2>

      <Label>Use Case</Label>
      <SelectList<typeof SmsUseCases[number]>
        dataSource={{ type: "sync", options: SmsUseCases }}
        selectedOptionKeys={useCase ? new Set([useCase.value]) : new Set()}
        onOptionsConfirmed={(keys) => {
          const selected =
            keys.size === 0
              ? null
              : SmsUseCases.find((u) => u.value === Array.from(keys)[0]);
          setUseCase(selected || null);
        }}
        multiple={false}
        keyExtractor={(u) => u.value}
        itemRenderer={(u, selectStore) => (
          <SelectListItem key={u.value} label={u.label} item={u} store={selectStore} />
        )}
        heading="Select Use Case"
        nullableOption={{ label: "Select Use Case", key: "null" }}
        trigger={<Button>{useCase ? useCase.label : "Select Use Case"}</Button>}
      />

      <Label className="mt-4">Message</Label>
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        className="w-full border rounded-md p-2 mt-1"
        rows={5}
      />

      <Label className="mt-4">Status</Label>
      <SelectList<typeof SmsStatuses[number]>
        dataSource={{ type: "sync", options: SmsStatuses }}
        selectedOptionKeys={new Set([status.value])}
        onOptionsConfirmed={(keys) => {
          const selected = SmsStatuses.find((s) => s.value === Array.from(keys)[0]);
          if (selected) setStatus(selected);
        }}
        multiple={false}
        keyExtractor={(s) => s.value}
        itemRenderer={(s, store) => <SelectListItem key={s.value} label={s.label} item={s} store={store} />}
        heading="Select Status"
        nullableOption={{ label: "Select Status", key: "null" }}
        trigger={<Button>{status.label}</Button>}
      />

      <div className="mt-6 flex gap-3">
        <Button onClick={() => setPreview(true)}>Preview SMS</Button>
        <Button onClick={handleSave}>Save Template</Button>
      </div>

      {preview && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg p-6 w-[400px]">
            <h2 className="text-lg font-semibold mb-3">SMS Preview</h2>
            <p className="text-gray-700 mb-6">{message.replace("{{user_name}}", "John Doe")}</p>
            <button onClick={() => setPreview(false)} className="bg-gray-200 px-4 py-2 rounded-md">
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
