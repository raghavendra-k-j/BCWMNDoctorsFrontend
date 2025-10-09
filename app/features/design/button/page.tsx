import { Button } from "@/ui/components/button";
import { Settings, ArrowUpIcon, CircleFadingArrowUpIcon, GitBranch, Plus, Trash2 } from "lucide-react";

export default function ButtonPage() {
    return (
        <div className="space-y-12 p-8">
            <div>
                <h1 className="text-3xl font-bold mb-2">Button Component Demo</h1>
                <p className="text-muted-foreground">
                    Demonstrating all variants, sizes, icon buttons, buttons with icons, and loading states.
                </p>
            </div>

            {/* Variants */}
            <section>
                <h2 className="text-2xl font-semibold mb-4">Variants</h2>
                <div className="flex flex-wrap gap-4">
                    <Button variant="default">Default</Button>
                    <Button variant="destructive">Destructive</Button>
                    <Button variant="success">Success</Button>
                    <Button variant="outline">Outline</Button>
                    <Button variant="ghost">Ghost</Button>
                    <Button variant="link">Link</Button>
                </div>
            </section>

            {/* Sizes */}
            <section>
                <h2 className="text-2xl font-semibold mb-4">Sizes</h2>
                <div className="flex flex-wrap items-center gap-4">
                    <Button size="sm">Small</Button>
                    <Button size="default">Default</Button>
                    <Button size="lg">Large</Button>
                </div>
            </section>

            {/* Icon Buttons */}
            <section>
                <h2 className="text-2xl font-semibold mb-4">Icon Buttons</h2>
                <div className="flex flex-wrap items-center gap-4">
                    <Button size="icon-sm" aria-label="Small icon">
                        <Plus />
                    </Button>
                    <Button size="icon" aria-label="Default icon">
                        <Plus />
                    </Button>
                    <Button size="icon-lg" aria-label="Large icon">
                        <Plus />
                    </Button>
                </div>
            </section>

            {/* Buttons with Icons */}
            <section>
                <h2 className="text-2xl font-semibold mb-4">Buttons with Icons</h2>
                <div className="space-y-4">
                    <div className="flex flex-wrap gap-4">
                        <Button variant="default">
                            <Plus /> Add Item
                        </Button>
                        <Button variant="destructive">
                            <Trash2 /> Delete
                        </Button>
                        <Button variant="success">
                            <GitBranch /> Create Branch
                        </Button>
                        <Button variant="outline">
                            <Settings /> Settings
                        </Button>
                        <Button variant="ghost">
                            <ArrowUpIcon /> Upload
                        </Button>
                    </div>
                    <div className="flex flex-wrap gap-4">
                        <Button variant="default" size="sm">
                            <Plus /> Add
                        </Button>
                        <Button variant="outline" size="lg">
                            <GitBranch /> New Branch
                        </Button>
                    </div>
                </div>
            </section>

            {/* Loading States */}
            <section>
                <h2 className="text-2xl font-semibold mb-4">Loading States</h2>
                <div className="space-y-6">
                    <div>
                        <h3 className="text-lg font-medium mb-3">Different Variants</h3>
                        <div className="flex flex-wrap gap-4">
                            <Button variant="default" loading>
                                Loading
                            </Button>
                            <Button variant="destructive" loading>
                                Deleting
                            </Button>
                            <Button variant="success" loading>
                                Saving
                            </Button>
                            <Button variant="outline" loading>
                                Processing
                            </Button>
                        </div>
                    </div>
                    <div>
                        <h3 className="text-lg font-medium mb-3">Different Sizes</h3>
                        <div className="flex flex-wrap items-center gap-4">
                            <Button size="sm" loading>
                                Small
                            </Button>
                            <Button size="default" loading>
                                Default
                            </Button>
                            <Button size="lg" loading>
                                Large
                            </Button>
                        </div>
                    </div>
                    <div>
                        <h3 className="text-lg font-medium mb-3">With Icons</h3>
                        <div className="flex flex-wrap gap-4">
                            <Button variant="outline" loading>
                                <Plus /> Adding
                            </Button>
                            <Button variant="destructive" size="sm" loading>
                                <Trash2 /> Removing
                            </Button>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
