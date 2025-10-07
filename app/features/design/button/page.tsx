import { Button } from "@/ui/components/button";
import { Settings } from "lucide-react";

export default function ButtonPage() {
    return (
        <div className="space-y-4">
            <h2 className="text-2xl font-bold">Button Component Preview</h2>
            <div className="space-x-2">
                <Button>Default</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="destructive">Destructive</Button>
                <Button variant="success">Success</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="link">Link</Button>
            </div>
            <div className="space-x-2">
                <Button size="sm">Small</Button>
                <Button size="default">Default</Button>
                <Button size="lg">Large</Button>
                <Button size="icon"><Settings /></Button>
                <Button size="icon-sm"><Settings /></Button>
                <Button size="icon-lg"><Settings /></Button>
            </div>
            <div className="space-x-2">
                <Button loading>Loading</Button>
                <Button disabled>Disabled</Button>
            </div>
        </div>
    );
}
