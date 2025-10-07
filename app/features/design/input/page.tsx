import { Input } from "@/ui/components/input";
import { Textarea } from "@/ui/components/textarea";

export default function InputPage() {
    return (
        <div className="space-y-4">
            <h2 className="text-2xl font-bold">Input Component Preview</h2>
            <div className="space-y-2 max-w-xs">
                <Input placeholder="Default input" />
                <Input type="password" placeholder="Password input" />
                <Input type="email" placeholder="Email input" />
                <Input disabled placeholder="Disabled input" />
            </div>
            <h2 className="text-2xl font-bold">Textarea Component Preview</h2>
            <div className="space-y-2 max-w-xs">
                <Textarea placeholder="Default textarea" />
                <Textarea disabled placeholder="Disabled textarea" />
            </div>
        </div>
    );
}
