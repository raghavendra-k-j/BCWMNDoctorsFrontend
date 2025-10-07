import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/ui/components/input-group";
import { Search } from "lucide-react";

export default function InputGroupPage() {
    return (
        <div className="space-y-4">
            <h2 className="text-2xl font-bold">Input Group Component Preview</h2>
            <InputGroup>
                <InputGroupInput placeholder="Search..." />
                <InputGroupAddon>
                    <Search />
                </InputGroupAddon>
                <InputGroupAddon align="inline-end">
                    <InputGroupButton>Search</InputGroupButton>
                </InputGroupAddon>
            </InputGroup>
        </div>
    );
}