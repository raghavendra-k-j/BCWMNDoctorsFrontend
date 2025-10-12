"use client"

import { Button } from "@/ui/components/button";
import { SelectList, SelectListItem, SelectListErrorView } from "@/ui/components/select-list";
import { RefreshCw } from "lucide-react";

type Country = {
    id: string;
    name: string;
}

const countries = [
    { id: "us", name: "United States" },
    { id: "ca", name: "Canada" },
    { id: "mx", name: "Mexico" },
    { id: "uk", name: "United Kingdom" },
    { id: "fr", name: "France" },
    { id: "de", name: "Germany" },
    { id: "jp", name: "Japan" },
    { id: "cn", name: "China" },
    { id: "in", name: "India" },
    { id: "br", name: "Brazil" },
    { id: "za", name: "South Africa" },
    { id: "au", name: "Australia" },
    { id: "it", name: "Italy" },
    { id: "es", name: "Spain" },
    { id: "ru", name: "Russia" },
    { id: "kr", name: "South Korea" },
    { id: "se", name: "Sweden" },
    { id: "nl", name: "Netherlands" },
    { id: "ch", name: "Switzerland" },
    { id: "be", name: "Belgium" },
    { id: "ar", name: "Argentina" },
];

type User = {
    id: number;
    name: string;
    email: string;
    role: string;
}

type Gender = {
    id: string;
    label: string;
}

type Status = {
    id: string;
    label: string;
    color: string;
}

// Additional data for new examples
const genders: Gender[] = [
    { id: "male", label: "Male" },
    { id: "female", label: "Female" },
    { id: "other", label: "Other" },
    { id: "prefer-not-to-say", label: "Prefer not to say" },
];

const statuses: Status[] = [
    { id: "active", label: "Active", color: "green" },
    { id: "inactive", label: "Inactive", color: "gray" },
    { id: "pending", label: "Pending", color: "yellow" },
    { id: "suspended", label: "Suspended", color: "red" },
    { id: "banned", label: "Banned", color: "red" },
];

// Mock async functions with different behaviors
const loadUsersSuccess = async (): Promise<User[]> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    return [
        { id: 1, name: "John Doe", email: "john@example.com", role: "Admin" },
        { id: 2, name: "Jane Smith", email: "jane@example.com", role: "User" },
        { id: 3, name: "Bob Johnson", email: "bob@example.com", role: "Moderator" },
        { id: 4, name: "Alice Brown", email: "alice@example.com", role: "User" },
        { id: 5, name: "Charlie Wilson", email: "charlie@example.com", role: "Admin" },
    ];
};

const loadUsersError = async (): Promise<User[]> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    // Simulate network error
    throw new Error("Failed to connect to server. Please check your internet connection.");
};

const loadUsersSlowError = async (): Promise<User[]> => {
    // Simulate very slow API that eventually fails
    await new Promise(resolve => setTimeout(resolve, 3000));
    throw new Error("Server timeout. The request took too long to complete.");
};

// State to track retry attempts for demonstration
let retryAttempts = 0;

const loadUsersWithRetrySuccess = async (): Promise<User[]> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1200));
    
    if (retryAttempts === 0) {
        // First attempt fails
        retryAttempts++;
        throw new Error("Network connection lost. Please try again.");
    } else {
        // Subsequent attempts succeed
        retryAttempts = 0; // Reset for next demo
        return [
            { id: 1, name: "Sarah Johnson", email: "sarah@example.com", role: "Manager" },
            { id: 2, name: "Mike Chen", email: "mike@example.com", role: "Developer" },
            { id: 3, name: "Lisa Wong", email: "lisa@example.com", role: "Designer" },
            { id: 4, name: "David Kim", email: "david@example.com", role: "Analyst" },
            { id: 5, name: "Emma Davis", email: "emma@example.com", role: "Coordinator" },
        ];
    }
};

const selectedCountries = new Set<string>(["us", "ca"]);
const selectedCountry = new Set<string>(["us"]);
const selectedUsers = new Set<number>([1, 2]);
const selectedUser = new Set<number>([1]);
const selectedGender = new Set<string>(["male"]);
const selectedStatus = new Set<string>(["active"]);

export default function SelectListPage() {
    return (
        <div className="space-y-8 p-6">
            <div>
                <h1 className="text-2xl font-bold mb-6">SelectList Component Examples</h1>
                <p className="text-muted-foreground mb-8">
                    Comprehensive examples demonstrating sync and async modes with various error handling scenarios.
                </p>
            </div>

            {/* Example 1: Sync Mode - Basic Multi Select */}
            <div className="border rounded-lg p-4">
                <h2 className="text-lg font-semibold mb-2">1. Sync Mode - Multi Select Countries</h2>
                <p className="text-sm text-muted-foreground mb-4">
                    Basic synchronous data loading with multiple selection and search functionality.
                </p>
                <SelectList<Country>
                    dataSource={{ type: "sync", options: countries }}
                    selectedOptionKeys={selectedCountries}
                    onOptionsConfirmed={(keys) => {
                        console.log("Selected countries:", Array.from(keys));
                        selectedCountries.clear();
                        keys.forEach((key) => selectedCountries.add(key as string));
                    }}
                    multiple={true}
                    keyExtractor={(value) => value.id}
                    itemRenderer={(value, store) => (
                        <SelectListItem
                            key={value.id}
                            label={value.name}
                            item={value}
                            store={store}
                        />
                    )}
                    searchOptions={{
                        placeholder: "Search countries...",
                        searchKey: (country) => country.name
                    }}
                    trigger={<Button>Select Countries</Button>}
                />
            </div>

            {/* Example 2: Sync Mode - Single Select */}
            <div className="border rounded-lg p-4">
                <h2 className="text-lg font-semibold mb-2">2. Sync Mode - Single Select Country</h2>
                <p className="text-sm text-muted-foreground mb-4">
                    Synchronous data with single selection. Selection closes the popover immediately.
                </p>
                <SelectList<Country>
                    dataSource={{ type: "sync", options: countries }}
                    selectedOptionKeys={selectedCountry}
                    onOptionsConfirmed={(keys) => {
                        console.log("Selected country:", Array.from(keys));
                        selectedCountry.clear();
                        keys.forEach((key) => selectedCountry.add(key as string));
                    }}
                    multiple={false}
                    keyExtractor={(value) => value.id}
                    itemRenderer={(value, store) => (
                        <SelectListItem
                            key={value.id}
                            label={value.name}
                            item={value}
                            store={store}
                        />
                    )}
                    searchOptions={{
                        placeholder: "Search countries...",
                        searchKey: (country) => country.name
                    }}
                    trigger={<Button>Select Country</Button>}
                />
            </div>

            {/* Example 3: Async Mode - Success */}
            <div className="border rounded-lg p-4">
                <h2 className="text-lg font-semibold mb-2">3. Async Mode - Load Users (Success)</h2>
                <p className="text-sm text-muted-foreground mb-4">
                    Asynchronous data loading that succeeds. Shows loading spinner during fetch.
                </p>
                <SelectList<User>
                    dataSource={{
                        type: "async",
                        loadOptions: loadUsersSuccess
                    }}
                    selectedOptionKeys={selectedUsers}
                    onOptionsConfirmed={(keys) => {
                        console.log("Selected users:", Array.from(keys));
                        selectedUsers.clear();
                        keys.forEach((key) => selectedUsers.add(key as number));
                    }}
                    multiple={true}
                    keyExtractor={(value) => value.id}
                    itemRenderer={(value, store) => (
                        <SelectListItem
                            key={value.id}
                            label={`${value.name} (${value.role})`}
                            item={value}
                            store={store}
                        />
                    )}
                    searchOptions={{
                        placeholder: "Search users...",
                        searchKey: (user) => `${user.name} ${user.email} ${user.role}`
                    }}
                    trigger={<Button>Load Users</Button>}
                />
            </div>

            {/* Example 4: Async Mode - Retry Success Demo */}
            <div className="border rounded-lg p-4">
                <h2 className="text-lg font-semibold mb-2">4. Async Mode - Retry Success Demo</h2>
                <p className="text-sm text-muted-foreground mb-4">
                    First load fails with network error. Click retry to see successful reload with different data.
                </p>
                <SelectList<User>
                    dataSource={{
                        type: "async",
                        loadOptions: loadUsersWithRetrySuccess
                    }}
                    selectedOptionKeys={new Set<number>()}
                    onOptionsConfirmed={(keys) => {
                        console.log("Selected users:", Array.from(keys));
                    }}
                    multiple={true}
                    keyExtractor={(value) => value.id}
                    itemRenderer={(value, store) => (
                        <SelectListItem
                            key={value.id}
                            label={`${value.name} (${value.role})`}
                            item={value}
                            store={store}
                        />
                    )}
                    searchOptions={{
                        placeholder: "Search users...",
                        searchKey: (user) => `${user.name} ${user.email} ${user.role}`
                    }}
                    trigger={<Button>Load Users (Retry Demo)</Button>}
                />
            </div>

            {/* Example 5: Async Mode - Error with Default Handler */}
            <div className="border rounded-lg p-4">
                <h2 className="text-lg font-semibold mb-2">5. Async Mode - Load Users (Network Error)</h2>
                <p className="text-sm text-muted-foreground mb-4">
                    Asynchronous loading that fails with network error. Uses default error handler with retry button.
                </p>
                <SelectList<User>
                    dataSource={{
                        type: "async",
                        loadOptions: loadUsersError
                    }}
                    selectedOptionKeys={new Set<number>()}
                    onOptionsConfirmed={(keys) => {
                        console.log("Selected users:", Array.from(keys));
                    }}
                    multiple={true}
                    keyExtractor={(value) => value.id}
                    itemRenderer={(value, store) => (
                        <SelectListItem
                            key={value.id}
                            label={`${value.name} (${value.role})`}
                            item={value}
                            store={store}
                        />
                    )}
                    searchOptions={{
                        placeholder: "Search users...",
                        searchKey: (user) => `${user.name} ${user.email} ${user.role}`
                    }}
                    trigger={<Button>Load Users (Will Fail)</Button>}
                />
            </div>

            {/* Example 6: Async Mode - Custom Error Handler */}
            <div className="border rounded-lg p-4">
                <h2 className="text-lg font-semibold mb-2">6. Async Mode - Load Users (Timeout Error with Custom Handler)</h2>
                <p className="text-sm text-muted-foreground mb-4">
                    Asynchronous loading with timeout error and custom error renderer showing detailed error information.
                </p>
                <SelectList<User>
                    dataSource={{
                        type: "async",
                        loadOptions: loadUsersSlowError,
                        errorRenderer: (error, retry) => (
                            <SelectListErrorView
                                message="Server Timeout"
                                description="The request took too long to complete. This might be due to high server load or network issues."
                                retryOptions={{
                                    text: "Try Again",
                                    callback: retry
                                }}
                            />
                        )
                    }}
                    selectedOptionKeys={selectedUser}
                    onOptionsConfirmed={(keys) => {
                        console.log("Selected user:", Array.from(keys));
                        selectedUser.clear();
                        keys.forEach((key) => selectedUser.add(key as number));
                    }}
                    multiple={false}
                    keyExtractor={(value) => value.id}
                    itemRenderer={(value, store) => (
                        <SelectListItem
                            key={value.id}
                            label={`${value.name} (${value.role})`}
                            item={value}
                            store={store}
                        />
                    )}
                    searchOptions={{
                        placeholder: "Search users...",
                        searchKey: (user) => `${user.name} ${user.email} ${user.role}`
                    }}
                    trigger={<Button>Load Users (Slow Timeout)</Button>}
                />
            </div>

            {/* Example 7: Async Mode - Custom Error with Custom Button */}
            <div className="border rounded-lg p-4">
                <h2 className="text-lg font-semibold mb-2">7. Async Mode - Custom Error with Custom Retry Button</h2>
                <p className="text-sm text-muted-foreground mb-4">
                    Custom error handler with a custom retry button that includes an icon.
                </p>
                <SelectList<User>
                    dataSource={{
                        type: "async",
                        loadOptions: loadUsersError,
                        errorRenderer: (error, retry) => (
                            <SelectListErrorView
                                message="Connection Failed"
                                description="Unable to load user data. Please check your connection and try again."
                                retryOptions={{
                                    callback: retry
                                }}
                                customRetryButton={
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={retry}
                                        className="flex items-center gap-2"
                                    >
                                        <RefreshCw className="size-4" />
                                        Refresh
                                    </Button>
                                }
                            />
                        )
                    }}
                    selectedOptionKeys={new Set<number>()}
                    onOptionsConfirmed={(keys) => {
                        console.log("Selected users:", Array.from(keys));
                    }}
                    multiple={true}
                    keyExtractor={(value) => value.id}
                    itemRenderer={(value, store) => (
                        <SelectListItem
                            key={value.id}
                            label={`${value.name} (${value.role})`}
                            item={value}
                            store={store}
                        />
                    )}
                    trigger={<Button variant="outline">Load Users (Custom Error)</Button>}
                />
            </div>

            {/* Example 8: Sync Mode - Gender Selection */}
            <div className="border rounded-lg p-4">
                <h2 className="text-lg font-semibold mb-2">8. Sync Mode - Gender Selection</h2>
                <p className="text-sm text-muted-foreground mb-4">
                    Simple gender selection with single choice. Demonstrates basic form field usage.
                </p>
                <SelectList<Gender>
                    dataSource={{ type: "sync", options: genders }}
                    selectedOptionKeys={selectedGender}
                    onOptionsConfirmed={(keys) => {
                        console.log("Selected gender:", Array.from(keys));
                        selectedGender.clear();
                        keys.forEach((key) => selectedGender.add(key as string));
                    }}
                    multiple={false}
                    keyExtractor={(value) => value.id}
                    itemRenderer={(value, store) => (
                        <SelectListItem
                            key={value.id}
                            label={value.label}
                            item={value}
                            store={store}
                        />
                    )}
                    trigger={<Button variant="outline">Select Gender</Button>}
                />
            </div>

            {/* Example 9: Sync Mode - Status Selection with Colors */}
            <div className="border rounded-lg p-4">
                <h2 className="text-lg font-semibold mb-2">9. Sync Mode - Status Selection</h2>
                <p className="text-sm text-muted-foreground mb-4">
                    Status selection with color indicators. Shows how to customize item rendering.
                </p>
                <SelectList<Status>
                    dataSource={{ type: "sync", options: statuses }}
                    selectedOptionKeys={selectedStatus}
                    onOptionsConfirmed={(keys) => {
                        console.log("Selected status:", Array.from(keys));
                        selectedStatus.clear();
                        keys.forEach((key) => selectedStatus.add(key as string));
                    }}
                    multiple={false}
                    keyExtractor={(value) => value.id}
                    itemRenderer={(value, store) => (
                        <SelectListItem
                            key={value.id}
                            label={
                                <div className="flex items-center gap-2">
                                    <div 
                                        className={`w-2 h-2 rounded-full ${
                                            value.color === 'green' ? 'bg-green-500' :
                                            value.color === 'yellow' ? 'bg-yellow-500' :
                                            value.color === 'red' ? 'bg-red-500' :
                                            'bg-gray-500'
                                        }`}
                                    />
                                    {value.label}
                                </div>
                            }
                            item={value}
                            store={store}
                        />
                    )}
                    trigger={<Button variant="outline">Select Status</Button>}
                />
            </div>

            {/* Example 10: Sync Mode - Confirmation with OK Button */}
            <div className="border rounded-lg p-4">
                <h2 className="text-lg font-semibold mb-2">10. Sync Mode - Multi Select with OK Confirmation</h2>
                <p className="text-sm text-muted-foreground mb-4">
                    Multiple selection that requires explicit confirmation with OK button.
                </p>
                <SelectList<Country>
                    dataSource={{ type: "sync", options: countries }}
                    selectedOptionKeys={new Set<string>()}
                    onOptionsConfirmed={(keys) => {
                        console.log("Confirmed countries:", Array.from(keys));
                        alert(`Selected ${keys.size} countries: ${Array.from(keys).join(", ")}`);
                    }}
                    multiple={true}
                    keyExtractor={(value) => value.id}
                    itemRenderer={(value, store) => (
                        <SelectListItem
                            key={value.id}
                            label={value.name}
                            item={value}
                            store={store}
                        />
                    )}
                    searchOptions={{
                        placeholder: "Search countries...",
                        searchKey: (country) => country.name
                    }}
                    trigger={<Button variant="outline">Select Countries (OK Required)</Button>}
                />
            </div>
        </div>
    );
}