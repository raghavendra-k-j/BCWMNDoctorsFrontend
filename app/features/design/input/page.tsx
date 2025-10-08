import { Input } from "@/ui/components/input";
import { SearchInput } from "@/ui/components/search-input";
import { Textarea } from "@/ui/components/textarea";

export default function InputPage() {
    return (
        <div className="space-y-4 max-w-xs">
            <Input placeholder="Default input" />
            <Input type="password" placeholder="Password input" />
            <Input type="email" placeholder="Email input" />
            <Input disabled placeholder="Disabled input" />
            <SearchInput onTextChanged={(query) => console.log('Search:', query)} placeholder="Search..." />
            <Textarea placeholder="Default textarea" />
            <Textarea disabled placeholder="Disabled textarea" />
        </div>
    );
}
