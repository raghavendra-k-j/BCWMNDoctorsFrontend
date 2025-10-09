import {
    InputGroup,
    InputGroupAddon,
    InputGroupButton,
    InputGroupInput,
    InputGroupTextarea,
    InputGroupText
} from "@/ui/components/input-group";
import {
    Search,
    Mail,
    User,
    Lock,
    Eye,
    EyeOff,
    Copy,
    Send,
    Info,
    Loader2,
    ChevronDown,
    Phone,
    DollarSign,
    Calendar
} from "lucide-react";

// Individual example components for documentation
export const InputGroupDemo = () => (
    <InputGroup>
        <InputGroupInput placeholder="Search..." />
        <InputGroupAddon>
            <Search />
        </InputGroupAddon>
        <InputGroupAddon align="inline-end">
            <InputGroupButton>Search</InputGroupButton>
        </InputGroupAddon>
    </InputGroup>
);

export const InputGroupIcon = () => (
    <InputGroup>
        <InputGroupAddon>
            <Search />
        </InputGroupAddon>
        <InputGroupInput placeholder="Search products..." />
    </InputGroup>
);

export const InputGroupTextExample = () => (
    <InputGroup>
        <InputGroupAddon>
            <InputGroupText>https://</InputGroupText>
        </InputGroupAddon>
        <InputGroupInput placeholder="example.com" />
        <InputGroupAddon align="inline-end">
            <InputGroupText>.com</InputGroupText>
        </InputGroupAddon>
    </InputGroup>
);

export const InputGroupButtonExample = () => (
    <InputGroup>
        <InputGroupInput placeholder="Enter your email" />
        <InputGroupAddon align="inline-end">
            <InputGroupButton variant="destructive">Subscribe</InputGroupButton>
        </InputGroupAddon>
    </InputGroup>
);

export const InputGroupTooltip = () => (
    <div>
        <InputGroup>
            <InputGroupInput placeholder="Enter API key" />
            <InputGroupAddon>
                <Info className="cursor-help" />
            </InputGroupAddon>
        </InputGroup>
        <p className="text-xs text-secondary mt-1">Your API key from settings</p>
    </div>
);

export const InputGroupTextareaExample = () => (
    <InputGroup>
        <InputGroupTextarea placeholder="Enter your message..." rows={3} />
        <InputGroupAddon align="block-end">
            <InputGroupButton size="sm">Send</InputGroupButton>
        </InputGroupAddon>
    </InputGroup>
);

export const InputGroupSpinner = () => (
    <InputGroup>
        <InputGroupInput placeholder="Processing..." />
        <InputGroupAddon>
            <Loader2 className="animate-spin" />
        </InputGroupAddon>
    </InputGroup>
);

export const InputGroupLabel = () => (
    <div className="space-y-2">
        <InputGroup>
            <InputGroupAddon>
                <User />
            </InputGroupAddon>
            <InputGroupInput placeholder="Full Name" />
        </InputGroup>
        <InputGroup>
            <InputGroupAddon>
                <Mail />
            </InputGroupAddon>
            <InputGroupInput type="email" placeholder="Email Address" />
        </InputGroup>
    </div>
);

export const InputGroupDropdown = () => (
    <InputGroup>
        <InputGroupAddon>
            <Phone />
        </InputGroupAddon>
        <InputGroupInput placeholder="Phone number" />
        <InputGroupAddon>
            <select className="bg-transparent border-0 outline-none text-sm">
                <option>+1</option>
                <option>+44</option>
                <option>+91</option>
            </select>
            <ChevronDown className="ml-1" />
        </InputGroupAddon>
    </InputGroup>
);

export const InputGroupButtonGroup = () => (
    <InputGroup>
        <InputGroupAddon>
            <DollarSign />
        </InputGroupAddon>
        <InputGroupInput placeholder="Amount" />
        <InputGroupAddon>
            <InputGroupButton size="xs">USD</InputGroupButton>
            <InputGroupButton size="xs">EUR</InputGroupButton>
            <InputGroupButton size="xs">GBP</InputGroupButton>
        </InputGroupAddon>
    </InputGroup>
);

export const InputGroupCustom = () => (
    <InputGroup>
        <textarea
            data-slot="input-group-control"
            className="flex field-sizing-content min-h-16 w-full resize-none rounded-none border-0 bg-transparent px-3 py-2 text-base shadow-none focus-visible:ring-0 placeholder:text-tertiary"
            placeholder="Custom textarea with auto-resize..."
        />
        <InputGroupAddon align="block-end">
            <span className="text-xs text-secondary">Custom</span>
        </InputGroupAddon>
    </InputGroup>
);

export default function InputGroupPage() {
    return (
        <div className="space-y-12 max-w-[400px]">
            <div>
                <h2 className="text-2xl font-bold mb-4">Input Group Component Preview</h2>
                <p className="text-text-secondary mb-6">Comprehensive demonstration of all Input Group features and use cases.</p>
            </div>

            {/* Basic Demo */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold">Basic Demo</h3>
                <InputGroupDemo />
            </div>

            {/* Icon */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold">Icon</h3>
                <InputGroupIcon />
            </div>

            {/* Text */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold">Text</h3>
                <InputGroupTextExample />
            </div>

            {/* Button */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold">Button</h3>
                <InputGroupButtonExample />
            </div>

            {/* Tooltip */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold">Tooltip</h3>
                <InputGroupTooltip />
            </div>

            {/* Textarea */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold">Textarea</h3>
                <InputGroupTextareaExample />
            </div>

            {/* Spinner */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold">Spinner</h3>
                <InputGroupSpinner />
            </div>

            {/* Label */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold">Label</h3>
                <InputGroupLabel />
            </div>

            {/* Dropdown */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold">Dropdown</h3>
                <InputGroupDropdown />
            </div>

            {/* Button Group */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold">Button Group</h3>
                <InputGroupButtonGroup />
            </div>

            {/* Custom Input */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold">Custom Input</h3>
                <InputGroupCustom />
            </div>

            {/* Advanced Examples */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold">Advanced Examples</h3>

                {/* Password with toggle */}
                <InputGroup>
                    <InputGroupAddon>
                        <Lock />
                    </InputGroupAddon>
                    <InputGroupInput type="password" placeholder="Enter password" />
                    <InputGroupButton size="icon-xs" variant="ghost">
                        <Eye />
                    </InputGroupButton>
                </InputGroup>

                {/* Date picker style */}
                <InputGroup>
                    <InputGroupAddon>
                        <Calendar />
                    </InputGroupAddon>
                    <InputGroupInput placeholder="Select date" />
                    <InputGroupButton size="icon-xs">
                        <ChevronDown />
                    </InputGroupButton>
                </InputGroup>

                {/* Search with filters */}
                <InputGroup>
                    <InputGroupAddon>
                        <Search />
                    </InputGroupAddon>
                    <InputGroupInput placeholder="Search files..." />
                    <InputGroupAddon>
                        <select className="bg-transparent border-0 outline-none text-sm">
                            <option>All</option>
                            <option>Images</option>
                            <option>Documents</option>
                        </select>
                    </InputGroupAddon>
                    <InputGroupButton>Search</InputGroupButton>
                </InputGroup>
            </div>
        </div>
    );
}