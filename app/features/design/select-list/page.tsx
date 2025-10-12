import { useState } from "react";
import { SelectList, type SelectListOption } from "@/ui/components/select-list";
import { Badge } from "@/ui/components/badge";

// Sample data types
interface User {
    id: number;
    name: string;
    email: string;
    role: string;
    avatar?: string;
}

interface Tag {
    id: string;
    name: string;
    color: string;
}

enum Priority {
    Low = "low",
    Medium = "medium",
    High = "high",
    Urgent = "urgent"
}

export default function SelectListPage() {
    // Single select examples
    const [fruit, setFruit] = useState<string | null>(null);
    const [user, setUser] = useState<User | null>(null);
    const [priority, setPriority] = useState<Priority | null>(null);
    const [country, setCountry] = useState<string | null>(null);
    const [customUser, setCustomUser] = useState<User | null>(null);

    // Multi select examples
    const [fruits, setFruits] = useState<string[]>(["apple"]);
    const [users, setUsers] = useState<User[]>([]);
    const [priorities, setPriorities] = useState<Priority[]>([Priority.Medium]);
    const [teamMembers, setTeamMembers] = useState<string[]>([]);
    const [countries, setCountries] = useState<string[]>([]);
    const [tags, setTags] = useState<Tag[]>([]);

    // Fruit options (basic strings) - expanded
    const fruitOptions: SelectListOption<string>[] = [
        { label: "Apple", value: "apple" },
        { label: "Banana", value: "banana" },
        { label: "Orange", value: "orange" },
        { label: "Grape", value: "grape" },
        { label: "Pineapple", value: "pineapple" },
        { label: "Strawberry", value: "strawberry" },
        { label: "Blueberry", value: "blueberry" },
        { label: "Raspberry", value: "raspberry" },
        { label: "Blackberry", value: "blackberry" },
        { label: "Cherry", value: "cherry" },
        { label: "Peach", value: "peach" },
        { label: "Plum", value: "plum" },
        { label: "Apricot", value: "apricot" },
        { label: "Mango", value: "mango" },
        { label: "Kiwi", value: "kiwi" },
        { label: "Lemon", value: "lemon" },
        { label: "Lime", value: "lime" },
        { label: "Watermelon", value: "watermelon" },
        { label: "Cantaloupe", value: "cantaloupe" },
        { label: "Honeydew", value: "honeydew" },
        { label: "Dragon Fruit", value: "dragon-fruit" },
        { label: "Passion Fruit", value: "passion-fruit" },
        { label: "Pomegranate", value: "pomegranate" },
        { label: "Fig", value: "fig" },
        { label: "Date", value: "date" },
    ];

    // User options (custom objects) - expanded
    const userOptions: SelectListOption<User>[] = [
        {
            label: "Dr. Sarah Johnson",
            value: { id: 1, name: "Dr. Sarah Johnson", email: "sarah.johnson@clinic.com", role: "Doctor" }
        },
        {
            label: "Dr. Michael Chen",
            value: { id: 2, name: "Dr. Michael Chen", email: "michael.chen@clinic.com", role: "Doctor" }
        },
        {
            label: "Nurse Emily Davis",
            value: { id: 3, name: "Nurse Emily Davis", email: "emily.davis@clinic.com", role: "Nurse" }
        },
        {
            label: "Admin John Smith",
            value: { id: 4, name: "Admin John Smith", email: "john.smith@clinic.com", role: "Administrator" }
        },
        {
            label: "Dr. Lisa Wong",
            value: { id: 5, name: "Dr. Lisa Wong", email: "lisa.wong@clinic.com", role: "Doctor" }
        },
        {
            label: "Dr. Robert Taylor",
            value: { id: 6, name: "Dr. Robert Taylor", email: "robert.taylor@clinic.com", role: "Doctor" }
        },
        {
            label: "Nurse Karen Miller",
            value: { id: 7, name: "Nurse Karen Miller", email: "karen.miller@clinic.com", role: "Nurse" }
        },
        {
            label: "Tech Support David Lee",
            value: { id: 8, name: "Tech Support David Lee", email: "david.lee@clinic.com", role: "IT Support" }
        },
        {
            label: "Receptionist Anna Garcia",
            value: { id: 9, name: "Receptionist Anna Garcia", email: "anna.garcia@clinic.com", role: "Receptionist" }
        },
        {
            label: "Pharmacist Mark Wilson",
            value: { id: 10, name: "Pharmacist Mark Wilson", email: "mark.wilson@clinic.com", role: "Pharmacist" }
        },
        {
            label: "Lab Tech Susan Brown",
            value: { id: 11, name: "Lab Tech Susan Brown", email: "susan.brown@clinic.com", role: "Lab Technician" }
        },
        {
            label: "Physical Therapist James Rodriguez",
            value: { id: 12, name: "Physical Therapist James Rodriguez", email: "james.rodriguez@clinic.com", role: "Physical Therapist" }
        },
        {
            label: "Dietitian Maria Lopez",
            value: { id: 13, name: "Dietitian Maria Lopez", email: "maria.lopez@clinic.com", role: "Dietitian" }
        },
        {
            label: "Radiologist Thomas Anderson",
            value: { id: 14, name: "Radiologist Thomas Anderson", email: "thomas.anderson@clinic.com", role: "Radiologist" }
        },
        {
            label: "Cardiologist Jennifer Martinez",
            value: { id: 15, name: "Cardiologist Jennifer Martinez", email: "jennifer.martinez@clinic.com", role: "Cardiologist" }
        },
    ];

    // Priority options (enums)
    const priorityOptions: SelectListOption<Priority>[] = [
        { label: "🔴 Urgent", value: Priority.Urgent },
        { label: "🟠 High", value: Priority.High },
        { label: "🟡 Medium", value: Priority.Medium },
        { label: "🟢 Low", value: Priority.Low },
    ];

    // Team member options with React component labels - expanded
    const teamOptions: SelectListOption<string>[] = [
        {
            label: (
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                        JD
                    </div>
                    <span>John Doe</span>
                    <span className="text-xs text-muted-foreground">(Developer)</span>
                </div>
            ),
            value: "john"
        },
        {
            label: (
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                        JS
                    </div>
                    <span>Jane Smith</span>
                    <span className="text-xs text-muted-foreground">(Designer)</span>
                </div>
            ),
            value: "jane"
        },
        {
            label: (
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                        MB
                    </div>
                    <span>Mike Brown</span>
                    <span className="text-xs text-muted-foreground">(Manager)</span>
                </div>
            ),
            value: "mike"
        },
        {
            label: (
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                        AL
                    </div>
                    <span>Alice Lee</span>
                    <span className="text-xs text-muted-foreground">(QA Engineer)</span>
                </div>
            ),
            value: "alice"
        },
        {
            label: (
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                        BW
                    </div>
                    <span>Bob Wilson</span>
                    <span className="text-xs text-muted-foreground">(DevOps)</span>
                </div>
            ),
            value: "bob"
        },
        {
            label: (
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-indigo-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                        CT
                    </div>
                    <span>Carol Taylor</span>
                    <span className="text-xs text-muted-foreground">(Product Manager)</span>
                </div>
            ),
            value: "carol"
        },
        {
            label: (
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-pink-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                        DG
                    </div>
                    <span>David Garcia</span>
                    <span className="text-xs text-muted-foreground">(UX Researcher)</span>
                </div>
            ),
            value: "david"
        },
        {
            label: (
                <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-teal-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                        EM
                    </div>
                    <span>Eva Martinez</span>
                    <span className="text-xs text-muted-foreground">(Data Analyst)</span>
                </div>
            ),
            value: "eva"
        },
    ];

    // Large dataset for scrolling test
    const countryOptions: SelectListOption<string>[] = [
        { label: "Afghanistan", value: "afghanistan" },
        { label: "Albania", value: "albania" },
        { label: "Algeria", value: "algeria" },
        { label: "Argentina", value: "argentina" },
        { label: "Australia", value: "australia" },
        { label: "Austria", value: "austria" },
        { label: "Bangladesh", value: "bangladesh" },
        { label: "Belgium", value: "belgium" },
        { label: "Brazil", value: "brazil" },
        { label: "Canada", value: "canada" },
        { label: "Chile", value: "chile" },
        { label: "China", value: "china" },
        { label: "Colombia", value: "colombia" },
        { label: "Denmark", value: "denmark" },
        { label: "Egypt", value: "egypt" },
        { label: "Finland", value: "finland" },
        { label: "France", value: "france" },
        { label: "Germany", value: "germany" },
        { label: "Greece", value: "greece" },
        { label: "Hungary", value: "hungary" },
        { label: "Iceland", value: "iceland" },
        { label: "India", value: "india" },
        { label: "Indonesia", value: "indonesia" },
        { label: "Ireland", value: "ireland" },
        { label: "Italy", value: "italy" },
        { label: "Japan", value: "japan" },
        { label: "Jordan", value: "jordan" },
        { label: "Kenya", value: "kenya" },
        { label: "South Korea", value: "south-korea" },
        { label: "Lebanon", value: "lebanon" },
        { label: "Malaysia", value: "malaysia" },
        { label: "Mexico", value: "mexico" },
        { label: "Morocco", value: "morocco" },
        { label: "Netherlands", value: "netherlands" },
        { label: "New Zealand", value: "new-zealand" },
        { label: "Norway", value: "norway" },
        { label: "Pakistan", value: "pakistan" },
        { label: "Peru", value: "peru" },
        { label: "Philippines", value: "philippines" },
        { label: "Poland", value: "poland" },
        { label: "Portugal", value: "portugal" },
        { label: "Romania", value: "romania" },
        { label: "Russia", value: "russia" },
        { label: "Saudi Arabia", value: "saudi-arabia" },
        { label: "Singapore", value: "singapore" },
        { label: "South Africa", value: "south-africa" },
        { label: "Spain", value: "spain" },
        { label: "Sweden", value: "sweden" },
        { label: "Switzerland", value: "switzerland" },
        { label: "Thailand", value: "thailand" },
        { label: "Turkey", value: "turkey" },
        { label: "Ukraine", value: "ukraine" },
        { label: "United Arab Emirates", value: "uae" },
        { label: "United Kingdom", value: "uk" },
        { label: "United States", value: "usa" },
        { label: "Vietnam", value: "vietnam" },
    ];

    // Tag options for custom rendering demo
    const tagOptions: SelectListOption<Tag>[] = [
        { label: "Bug", value: { id: "bug", name: "Bug", color: "#ef4444" } },
        { label: "Feature", value: { id: "feature", name: "Feature", color: "#3b82f6" } },
        { label: "Enhancement", value: { id: "enhancement", name: "Enhancement", color: "#10b981" } },
        { label: "Documentation", value: { id: "docs", name: "Documentation", color: "#8b5cf6" } },
        { label: "Refactor", value: { id: "refactor", name: "Refactor", color: "#f59e0b" } },
        { label: "Testing", value: { id: "testing", name: "Testing", color: "#ec4899" } },
        { label: "Urgent", value: { id: "urgent", name: "Urgent", color: "#dc2626" } },
        { label: "Low Priority", value: { id: "low", name: "Low Priority", color: "#6b7280" } },
    ];

    return (
        <div className="space-y-12 p-8">
            <div>
                <h1 className="text-3xl font-bold mb-2">SelectList Component Demo</h1>
                <p className="text-muted-foreground">
                    Demonstrating the unified SelectList component that supports both single and multi-select modes with various data types.
                </p>
            </div>

            {/* Single Select Examples */}
            <section>
                <h2 className="text-2xl font-semibold mb-4">Single Select Mode</h2>
                <p className="text-muted-foreground mb-6">
                    Single selection mode where only one option can be selected. The dropdown closes after selection.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {/* Basic String Single Select */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-medium">Basic Strings</h3>
                        <SelectList
                            options={fruitOptions}
                            value={fruit}
                            onValueChange={setFruit}
                            placeholder="Select a fruit..."
                        />
                        <div className="text-sm text-muted-foreground">
                            Selected: {fruit || "None"}
                        </div>
                    </div>

                    {/* Custom Object Single Select */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-medium">Custom Objects</h3>
                        <SelectList
                            options={userOptions}
                            value={user}
                            onValueChange={setUser}
                            getKey={(user) => user.id}
                            getLabel={(user) => `${user.name} (${user.role})`}
                            placeholder="Select a user..."
                        />
                        <div className="text-sm text-muted-foreground">
                            Selected: {user?.name || "None"}
                        </div>
                    </div>

                    {/* Enum Single Select */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-medium">Enum Values</h3>
                        <SelectList
                            options={priorityOptions}
                            value={priority}
                            onValueChange={setPriority}
                            placeholder="Select priority..."
                        />
                        <div className="text-sm text-muted-foreground">
                            Selected: {priority || "None"}
                        </div>
                    </div>

                    {/* Large Dataset Single Select */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-medium">Large Dataset (Countries)</h3>
                        <SelectList
                            options={countryOptions}
                            value={country}
                            onValueChange={setCountry}
                            placeholder="Select a country..."
                        />
                        <div className="text-sm text-muted-foreground">
                            Selected: {country || "None"}
                        </div>
                    </div>
                </div>
            </section>

            {/* Multi Select Examples */}
            <section>
                <h2 className="text-2xl font-semibold mb-4">Multi Select Mode</h2>
                <p className="text-muted-foreground mb-6">
                    Multi selection mode where multiple options can be selected. Selected items show removable chips.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Basic String Multi Select */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-medium">Basic Strings</h3>
                        <SelectList
                            options={fruitOptions}
                            value={fruits}
                            onValueChange={setFruits}
                            multiple={true}
                            placeholder="Select fruits..."
                        />
                        <div className="text-sm text-muted-foreground">
                            Selected: {fruits.length > 0 ? fruits.join(", ") : "None"}
                        </div>
                    </div>

                    {/* Custom Object Multi Select */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-medium">Custom Objects</h3>
                        <SelectList
                            options={userOptions}
                            value={users}
                            onValueChange={setUsers}
                            multiple={true}
                            getKey={(user) => user.id}
                            getLabel={(user) => user.name}
                            placeholder="Select team members..."
                        />
                        <div className="text-sm text-muted-foreground">
                            Selected: {users.length > 0 ? users.map(u => u.name).join(", ") : "None"}
                        </div>
                    </div>

                    {/* Enum Multi Select */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-medium">Enum Values</h3>
                        <SelectList
                            options={priorityOptions}
                            value={priorities}
                            onValueChange={setPriorities}
                            multiple={true}
                            placeholder="Select priorities..."
                        />
                        <div className="text-sm text-muted-foreground">
                            Selected: {priorities.length > 0 ? priorities.join(", ") : "None"}
                        </div>
                    </div>

                    {/* React Component Labels Multi Select */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-medium">React Component Labels</h3>
                        <SelectList
                            options={teamOptions}
                            value={teamMembers}
                            onValueChange={setTeamMembers}
                            multiple={true}
                            placeholder="Select team members..."
                        />
                        <div className="text-sm text-muted-foreground">
                            Selected: {teamMembers.length > 0 ? teamMembers.join(", ") : "None"}
                        </div>
                    </div>

                    {/* Large Dataset Multi Select */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-medium">Large Dataset (Countries)</h3>
                        <SelectList
                            options={countryOptions}
                            value={countries}
                            onValueChange={setCountries}
                            multiple={true}
                            placeholder="Select countries..."
                        />
                        <div className="text-sm text-muted-foreground">
                            Selected: {countries.length > 0 ? `${countries.length} countries` : "None"}
                        </div>
                    </div>
                </div>
            </section>

            {/* Comparison Section */}
            <section>
                <h2 className="text-2xl font-semibold mb-4">Mode Comparison</h2>
                <p className="text-muted-foreground mb-6">
                    Side-by-side comparison of single vs multi-select modes using the same data.
                </p>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="space-y-4">
                        <h3 className="text-lg font-medium text-blue-600">Single Select</h3>
                        <SelectList
                            options={fruitOptions}
                            value={fruit}
                            onValueChange={setFruit}
                            placeholder="Pick one fruit..."
                        />
                        <div className="text-sm text-muted-foreground">
                            Behavior: Dropdown closes after selection, shows single value
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-lg font-medium text-green-600">Multi Select</h3>
                        <SelectList
                            options={fruitOptions}
                            value={fruits}
                            onValueChange={setFruits}
                            multiple={true}
                            placeholder="Pick multiple fruits..."
                        />
                        <div className="text-sm text-muted-foreground">
                            Behavior: Dropdown stays open, shows chips with remove buttons
                        </div>
                    </div>
                </div>
            </section>

            {/* Search Functionality Section */}
            <section>
                <h2 className="text-2xl font-semibold mb-4">Search Functionality</h2>
                <p className="text-muted-foreground mb-6">
                    Enable search functionality to filter options. Includes customizable search logic and clearable search with X button.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Basic Search */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-medium">Basic Search with Clear Button</h3>
                        <SelectList
                            options={fruitOptions}
                            value={fruit}
                            onValueChange={setFruit}
                            searchable={true}
                            clearableSearch={true}
                            searchPlaceholder="Search fruits..."
                            placeholder="Select a fruit..."
                        />
                        <div className="text-sm text-muted-foreground">
                            Selected: {fruit || "None"}
                        </div>
                        <div className="text-xs text-gray-500 italic">
                            ✨ Try typing to search, then click X to clear the search
                        </div>
                    </div>

                    {/* Custom Search Function */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-medium">Custom Search (Users)</h3>
                        <SelectList
                            options={userOptions}
                            value={user}
                            onValueChange={setUser}
                            searchable={true}
                            clearableSearch={true}
                            searchPlaceholder="Search by name, email, or role..."
                            searchFunction={(option, query) => {
                                const user = option.value;
                                const searchTerm = query.toLowerCase();
                                return (
                                    user.name.toLowerCase().includes(searchTerm) ||
                                    user.email.toLowerCase().includes(searchTerm) ||
                                    user.role.toLowerCase().includes(searchTerm)
                                );
                            }}
                            getKey={(user) => user.id}
                            getLabel={(user) => `${user.name} (${user.role})`}
                            placeholder="Select a user..."
                        />
                        <div className="text-sm text-muted-foreground">
                            Selected: {user?.name || "None"}
                        </div>
                    </div>

                    {/* Large Dataset Search */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-medium">Large Dataset Search</h3>
                        <SelectList
                            options={countryOptions}
                            value={country}
                            onValueChange={setCountry}
                            searchable={true}
                            clearableSearch={true}
                            searchPlaceholder="Search countries..."
                            placeholder="Select a country..."
                        />
                        <div className="text-sm text-muted-foreground">
                            Selected: {country || "None"}
                        </div>
                    </div>

                    {/* Multi Select with Search */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-medium">Multi Select with Search</h3>
                        <SelectList
                            options={countryOptions}
                            value={countries}
                            onValueChange={setCountries}
                            multiple={true}
                            searchable={true}
                            clearableSearch={true}
                            searchPlaceholder="Search countries..."
                            placeholder="Select countries..."
                        />
                        <div className="text-sm text-muted-foreground">
                            Selected: {countries.length > 0 ? `${countries.length} countries` : "None"}
                        </div>
                    </div>
                </div>
            </section>

            {/* Custom Rendering Section */}
            <section>
                <h2 className="text-2xl font-semibold mb-4">Custom Selected Item Rendering</h2>
                <p className="text-muted-foreground mb-6">
                    Customize how selected items are displayed in the trigger button using <code className="bg-muted px-1 py-0.5 rounded">renderSelectedItem</code> or <code className="bg-muted px-1 py-0.5 rounded">renderSelectedItems</code> props.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Single Select Custom Render */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-medium">Single Select - Custom User Display</h3>
                        <SelectList
                            options={userOptions}
                            value={customUser}
                            onValueChange={setCustomUser}
                            getKey={(user) => user.id}
                            getLabel={(user) => user.name}
                            placeholder="Select a user..."
                            searchable={true}
                            clearableSearch={true}
                            renderSelectedItem={(user) => (
                                <div className="flex items-center gap-3 py-1">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-primary-600 text-white font-semibold text-sm shadow-md">
                                        {user.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()}
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-sm font-medium text-gray-900">{user.name}</span>
                                        <span className="text-xs text-gray-500">{user.email}</span>
                                    </div>
                                </div>
                            )}
                        />
                        <div className="text-sm text-muted-foreground">
                            Selected: {customUser?.name || "None"}
                        </div>
                        <div className="text-xs text-gray-500 italic">
                            ✨ Custom avatar and two-line display
                        </div>
                    </div>

                    {/* Multi Select Custom Render with Badges */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-medium">Multi Select - Custom Tag Badges</h3>
                        <SelectList
                            options={tagOptions}
                            value={tags}
                            onValueChange={setTags}
                            multiple={true}
                            getKey={(tag) => tag.id}
                            getLabel={(tag) => tag.name}
                            placeholder="Select tags..."
                            searchable={true}
                            clearableSearch={true}
                            renderSelectedItems={(selectedTags) => (
                                <div className="flex flex-wrap gap-1.5">
                                    {selectedTags.map((tag) => (
                                        <Badge
                                            key={tag.id}
                                            style={{ 
                                                backgroundColor: tag.color,
                                                color: 'white',
                                                border: 'none'
                                            }}
                                            className="px-2 py-1 text-xs font-medium shadow-sm"
                                        >
                                            {tag.name}
                                        </Badge>
                                    ))}
                                    {selectedTags.length > 0 && (
                                        <span className="text-xs text-gray-500 self-center ml-1 font-medium">
                                            ({selectedTags.length} tag{selectedTags.length !== 1 ? 's' : ''})
                                        </span>
                                    )}
                                </div>
                            )}
                        />
                        <div className="text-sm text-muted-foreground">
                            Selected: {tags.length > 0 ? tags.map(t => t.name).join(', ') : "None"}
                        </div>
                        <div className="text-xs text-gray-500 italic">
                            ✨ Custom colored badges with count
                        </div>
                    </div>

                    {/* Individual Item Custom Render */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-medium">Multi Select - Individual Item Render</h3>
                        <SelectList
                            options={userOptions.slice(0, 5)}
                            value={users}
                            onValueChange={setUsers}
                            multiple={true}
                            getKey={(user) => user.id}
                            getLabel={(user) => user.name}
                            placeholder="Select team members..."
                            searchable={true}
                            renderSelectedItem={(user) => (
                                <div className="flex items-center gap-2 bg-gradient-to-r from-blue-50 to-blue-100 px-2 py-1 rounded-md border border-blue-200">
                                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-500 text-white text-xs font-bold">
                                        {user.name.split(' ').map((n: string) => n[0]).join('').slice(0, 2)}
                                    </div>
                                    <span className="text-sm font-medium text-blue-900">{user.name}</span>
                                </div>
                            )}
                        />
                        <div className="text-sm text-muted-foreground">
                            Selected: {users.length > 0 ? users.map(u => u.name).join(', ') : "None"}
                        </div>
                        <div className="text-xs text-gray-500 italic">
                            ✨ Custom chips with gradient background
                        </div>
                    </div>

                    {/* Comparison: Default vs Custom */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-medium">Comparison: Default Rendering</h3>
                        <SelectList
                            options={tagOptions}
                            value={tags}
                            onValueChange={setTags}
                            multiple={true}
                            getKey={(tag) => tag.id}
                            getLabel={(tag) => tag.name}
                            placeholder="Select tags..."
                            searchable={true}
                        />
                        <div className="text-sm text-muted-foreground">
                            This uses the default rendering (compare with the custom badge version above)
                        </div>
                    </div>
                </div>
            </section>

            {/* Enhanced UI Section */}
            <section>
                <h2 className="text-2xl font-semibold mb-4">Enhanced UI Features</h2>
                <p className="text-muted-foreground mb-6">
                    New visual improvements including checkbox/radio-like indicators and better spacing.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                        <h3 className="text-lg font-medium">Single Select - Radio-like UI</h3>
                        <SelectList
                            options={priorityOptions}
                            value={priority}
                            onValueChange={setPriority}
                            placeholder="Select priority..."
                        />
                        <div className="text-sm text-muted-foreground">
                            Notice the circular radio-button style indicator
                        </div>
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-lg font-medium">Multi Select - Checkbox-like UI</h3>
                        <SelectList
                            options={priorityOptions}
                            value={priorities}
                            onValueChange={setPriorities}
                            multiple={true}
                            placeholder="Select priorities..."
                        />
                        <div className="text-sm text-muted-foreground">
                            Notice the square checkbox style indicators with checkmarks
                        </div>
                    </div>
                </div>
            </section>

            {/* API Reference */}
            <section>
                <h2 className="text-2xl font-semibold mb-4">API Reference</h2>
                <div className="space-y-4">
                    <div>
                        <h3 className="text-lg font-medium mb-2">Key Props</h3>
                        <div className="overflow-x-auto">
                            <table className="w-full border-collapse border border-border">
                                <thead>
                                    <tr className="bg-muted">
                                        <th className="border border-border p-2 text-left">Prop</th>
                                        <th className="border border-border p-2 text-left">Type</th>
                                        <th className="border border-border p-2 text-left">Description</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td className="border border-border p-2 font-mono text-sm">multiple</td>
                                        <td className="border border-border p-2 font-mono text-sm">boolean</td>
                                        <td className="border border-border p-2">Enable multi-select mode</td>
                                    </tr>
                                    <tr>
                                        <td className="border border-border p-2 font-mono text-sm">value</td>
                                        <td className="border border-border p-2 font-mono text-sm">T | T[] | null</td>
                                        <td className="border border-border p-2">Selected value(s)</td>
                                    </tr>
                                    <tr>
                                        <td className="border border-border p-2 font-mono text-sm">onValueChange</td>
                                        <td className="border border-border p-2 font-mono text-sm">(value: T | T[] | null) =&gt; void</td>
                                        <td className="border border-border p-2">Selection change callback</td>
                                    </tr>
                                    <tr>
                                        <td className="border border-border p-2 font-mono text-sm">getKey</td>
                                        <td className="border border-border p-2 font-mono text-sm">(value: T) =&gt; string | number</td>
                                        <td className="border border-border p-2">Extract unique identifier</td>
                                    </tr>
                                    <tr>
                                        <td className="border border-border p-2 font-mono text-sm">getLabel</td>
                                        <td className="border border-border p-2 font-mono text-sm">(value: T) =&gt; string | ReactNode</td>
                                        <td className="border border-border p-2">Extract display label</td>
                                    </tr>
                                    <tr>
                                        <td className="border border-border p-2 font-mono text-sm">searchable</td>
                                        <td className="border border-border p-2 font-mono text-sm">boolean</td>
                                        <td className="border border-border p-2">Enable search functionality</td>
                                    </tr>
                                    <tr>
                                        <td className="border border-border p-2 font-mono text-sm">clearableSearch</td>
                                        <td className="border border-border p-2 font-mono text-sm">boolean</td>
                                        <td className="border border-border p-2">Show clear (X) button in search input</td>
                                    </tr>
                                    <tr>
                                        <td className="border border-border p-2 font-mono text-sm">searchPlaceholder</td>
                                        <td className="border border-border p-2 font-mono text-sm">string</td>
                                        <td className="border border-border p-2">Placeholder text for search input</td>
                                    </tr>
                                    <tr>
                                        <td className="border border-border p-2 font-mono text-sm">searchFunction</td>
                                        <td className="border border-border p-2 font-mono text-sm">(option: SelectListOption&lt;T&gt;, query: string) =&gt; boolean</td>
                                        <td className="border border-border p-2">Custom search function</td>
                                    </tr>
                                    <tr className="bg-blue-50">
                                        <td className="border border-border p-2 font-mono text-sm font-bold">renderSelectedItem</td>
                                        <td className="border border-border p-2 font-mono text-sm">(value: T, index: number) =&gt; ReactNode</td>
                                        <td className="border border-border p-2">Custom render for each selected item</td>
                                    </tr>
                                    <tr className="bg-blue-50">
                                        <td className="border border-border p-2 font-mono text-sm font-bold">renderSelectedItems</td>
                                        <td className="border border-border p-2 font-mono text-sm">(values: T[]) =&gt; ReactNode</td>
                                        <td className="border border-border p-2">Custom render for all selected items (multi-select)</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}