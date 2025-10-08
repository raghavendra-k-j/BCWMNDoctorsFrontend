import { Button } from "@/ui/components/button";
import { Settings, ArrowUpIcon, CircleFadingArrowUpIcon, GitBranch } from "lucide-react";

export default function ButtonPage() {
    return (
        <div className="space-y-8">
            <h2 className="text-2xl font-bold">Button Component</h2>

            {/* Size */}
            <div>
                <h3 className="text-lg font-semibold mb-3">Size</h3>
                <div className="space-y-4">
                    <div>
                        <p className="text-sm text-muted-foreground mb-2">Small</p>
                        <div className="flex gap-2">
                            <Button size="sm" variant="outline">Small</Button>
                            <Button size="icon-sm" aria-label="Submit" variant="outline">
                                <ArrowUpIcon />
                            </Button>
                        </div>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground mb-2">Medium</p>
                        <div className="flex gap-2">
                            <Button variant="outline">Default</Button>
                            <Button size="icon" aria-label="Submit" variant="outline">
                                <ArrowUpIcon />
                            </Button>
                        </div>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground mb-2">Large</p>
                        <div className="flex gap-2">
                            <Button size="lg" variant="outline">Large</Button>
                            <Button size="icon-lg" aria-label="Submit" variant="outline">
                                <ArrowUpIcon />
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Default */}
            <div>
                <h3 className="text-lg font-semibold mb-3">Default</h3>
                <Button>Button</Button>
            </div>

            {/* Outline */}
            <div>
                <h3 className="text-lg font-semibold mb-3">Outline</h3>
                <Button variant="outline">Outline</Button>
            </div>

            {/* Secondary */}
            <div>
                <h3 className="text-lg font-semibold mb-3">Secondary</h3>
                <Button variant="secondary">Secondary</Button>
            </div>

            {/* Ghost */}
            <div>
                <h3 className="text-lg font-semibold mb-3">Ghost</h3>
                <Button variant="ghost">Ghost</Button>
            </div>

            {/* Destructive */}
            <div>
                <h3 className="text-lg font-semibold mb-3">Destructive</h3>
                <Button variant="destructive">Destructive</Button>
            </div>

            {/* Link */}
            <div>
                <h3 className="text-lg font-semibold mb-3">Link</h3>
                <Button variant="link">Link</Button>
            </div>

            {/* Icon */}
            <div>
                <h3 className="text-lg font-semibold mb-3">Icon</h3>
                <Button variant="outline" size="icon" aria-label="Submit">
                    <CircleFadingArrowUpIcon />
                </Button>
            </div>

            {/* With Icon */}
            <div>
                <h3 className="text-lg font-semibold mb-3">With Icon</h3>
                <Button variant="outline" size="sm">
                    <GitBranch /> New Branch
                </Button>
            </div>

            {/* Rounded */}
            <div>
                <h3 className="text-lg font-semibold mb-3">Rounded</h3>
                <Button variant="outline" size="icon" className="rounded-full">
                    <ArrowUpIcon />
                </Button>
            </div>

            {/* Spinner */}
            <div>
                <h3 className="text-lg font-semibold mb-3">Spinner</h3>
                <Button size="sm" variant="outline" disabled>
                    <Settings className="animate-spin" />
                    Submit
                </Button>
            </div>

            

        </div>
    );
}
