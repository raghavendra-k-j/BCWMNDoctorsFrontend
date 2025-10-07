import { ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from "@/ui/components/button-group";
import { Button } from "@/ui/components/button";
import { Settings, Download, Share, Bold, Italic, Underline } from "lucide-react";

export default function ButtonGroupPage() {
    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-2xl font-bold mb-4">Button Group Component Preview</h2>
                <p className="text-text-secondary mb-6">Group related buttons together for better organization.</p>
            </div>
            
            <div className="space-y-4">
                <h3 className="text-lg font-semibold">Horizontal Orientation</h3>
                <ButtonGroup>
                    <Button>Left</Button>
                    <Button>Center</Button>
                    <Button>Right</Button>
                </ButtonGroup>
            </div>

            <div className="space-y-4">
                <h3 className="text-lg font-semibold">With Icons</h3>
                <ButtonGroup>
                    <Button size="icon"><Bold /></Button>
                    <Button size="icon"><Italic /></Button>
                    <Button size="icon"><Underline /></Button>
                </ButtonGroup>
            </div>

            <div className="space-y-4">
                <h3 className="text-lg font-semibold">With Separator</h3>
                <ButtonGroup>
                    <Button>Save</Button>
                    <Button>Preview</Button>
                    <ButtonGroupSeparator orientation="horizontal" />
                    <Button variant="destructive">Delete</Button>
                </ButtonGroup>
            </div>

            <div className="space-y-4">
                <h3 className="text-lg font-semibold">Vertical Orientation</h3>
                <ButtonGroup orientation="vertical">
                    <Button className="justify-start w-full">Profile</Button>
                    <Button className="justify-start w-full">Settings</Button>
                    <Button className="justify-start w-full">Logout</Button>
                </ButtonGroup>
            </div>

            <div className="space-y-4">
                <h3 className="text-lg font-semibold">With Text Label</h3>
                <ButtonGroup>
                    <ButtonGroupText>Sort by:</ButtonGroupText>
                    <Button size="sm">Name</Button>
                    <Button size="sm">Date</Button>
                    <Button size="sm">Size</Button>
                </ButtonGroup>
            </div>

            <div className="space-y-4">
                <h3 className="text-lg font-semibold">Split Button</h3>
                <ButtonGroup>
                    <Button>Save Changes</Button>
                    <ButtonGroupSeparator orientation="horizontal" />
                    <Button size="icon"><Settings /></Button>
                </ButtonGroup>
            </div>

            <div className="space-y-4">
                <h3 className="text-lg font-semibold">Ghost Variant Group</h3>
                <ButtonGroup>
                    <Button variant="ghost">Share</Button>
                    <Button variant="ghost">Download</Button>
                    <Button variant="ghost">Settings</Button>
                </ButtonGroup>
            </div>
        </div>
    );
}