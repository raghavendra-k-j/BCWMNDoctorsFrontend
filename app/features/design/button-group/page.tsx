import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "@/ui/components/button-group";
import { Button } from "@/ui/components/button";
import { Settings, Download, Share } from "lucide-react";

export default function ButtonGroupPage() {
    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-bold mb-4">Button Group Component Preview</h2>
                <p className="text-text-secondary mb-6">Demonstrating sizes, separators, and text elements.</p>
            </div>

            <div className="space-y-4">
                <h3 className="text-lg font-semibold">Button Sizes</h3>
                <div className="space-y-2">
                    <ButtonGroup>
                        <Button size="sm" variant="outline">Small</Button>
                        <Button size="sm" variant="outline">Buttons</Button>
                    </ButtonGroup>
                    <ButtonGroup>
                        <Button size="default" variant="outline">Default</Button>
                        <Button size="default" variant="outline">Buttons</Button>
                    </ButtonGroup>
                    <ButtonGroup>
                        <Button size="lg" variant="outline">Large</Button>
                        <Button size="lg" variant="outline">Buttons</Button>
                    </ButtonGroup>
                </div>
            </div>

            <div className="space-y-4">
                <h3 className="text-lg font-semibold">With Separator</h3>
                <ButtonGroup>
                    <Button variant="outline">Edit</Button>
                    <Button variant="outline">View</Button>
                    <ButtonGroupSeparator orientation="horizontal" />
                    <Button variant="destructive">Delete</Button>
                </ButtonGroup>
            </div>

            <div className="space-y-4">
                <h3 className="text-lg font-semibold">With Text Element</h3>
                <ButtonGroup>
                    <ButtonGroupText className="bg-surface border-default">Actions:</ButtonGroupText>
                    <Button size="sm" variant="outline">Save</Button>
                    <Button size="sm" variant="outline">Cancel</Button>
                </ButtonGroup>
            </div>

            <div className="space-y-4">
                <h3 className="text-lg font-semibold">Combined Example</h3>
                <ButtonGroup>
                    <ButtonGroupText className="bg-surface border-default">Format:</ButtonGroupText>
                    <Button size="sm" variant="outline">Bold</Button>
                    <Button size="sm" variant="outline">Italic</Button>
                    <Button size="sm" variant="outline">Clear</Button>
                </ButtonGroup>
            </div>
        </div>
    );
}