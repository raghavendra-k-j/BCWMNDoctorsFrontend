import { RadioGroup, RadioGroupItem } from "@/ui/components/radio";

export default function RadioPage() {
    return (
        <div className="space-y-6 max-w-md">
            <div>
                <h3 className="text-lg font-semibold mb-2">Default Radio Group</h3>
                <RadioGroup defaultValue="option1">
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="option1" id="option1" />
                        <label htmlFor="option1">Option 1</label>
                    </div>
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="option2" id="option2" />
                        <label htmlFor="option2">Option 2</label>
                    </div>
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="option3" id="option3" />
                        <label htmlFor="option3">Option 3</label>
                    </div>
                </RadioGroup>
            </div>

            <div>
                <h3 className="text-lg font-semibold mb-2">Disabled Radio Group</h3>
                <RadioGroup defaultValue="option1" disabled>
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="option1" id="disabled1" />
                        <label htmlFor="disabled1">Option 1</label>
                    </div>
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="option2" id="disabled2" />
                        <label htmlFor="disabled2">Option 2</label>
                    </div>
                </RadioGroup>
            </div>

            <div>
                <h3 className="text-lg font-semibold mb-2">Horizontal Layout</h3>
                <RadioGroup defaultValue="option1" className="flex space-x-6">
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="option1" id="horizontal1" />
                        <label htmlFor="horizontal1">Yes</label>
                    </div>
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem value="option2" id="horizontal2" />
                        <label htmlFor="horizontal2">No</label>
                    </div>
                </RadioGroup>
            </div>

            <div>
                <h3 className="text-lg font-semibold mb-2">Error State</h3>
                <RadioGroup defaultValue="option1">
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem aria-invalid value="option1" id="error1" />
                        <label htmlFor="error1">Option 1</label>
                    </div>
                    <div className="flex items-center space-x-2">
                        <RadioGroupItem aria-invalid value="option2" id="error2" />
                        <label htmlFor="error2">Option 2</label>
                    </div>
                </RadioGroup>
            </div>
        </div>
    );
}