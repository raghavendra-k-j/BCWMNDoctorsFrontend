import { AdminUserDetailStore } from "../store";
import { Avatar } from "@/ui/components/avatar";
import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button";
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/ui/components/breadcrumb";
import { SquareTab as Tabs, SquareTabContent as TabsContent, SquareTabList as TabsList, SquareTabTrigger as TabsTrigger } from "@/ui/components/tabs";
import { Mail, Phone } from "lucide-react";
import { ProfileContent } from "./profile-tab";
import { AvailabilityContent } from "./availability-tab";

interface User {
    user_id: number;
    first_name: string;
    last_name: string;
    username: string;
    email: string;
    phone: string;
    gender: string;
    role: string;
    facility: string;
    status: string;
}

interface HeaderProps {
    user: User;
}

export function Header({ user }: HeaderProps) {
    return (
        <div className="bg-surface shadow-xs border-b border-default">
            <Breadcrumb className="px-6 py-1">
                <BreadcrumbList>
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/">Home</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbLink href="/admin/users">Users</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                        <BreadcrumbPage>{user.first_name} {user.last_name}</BreadcrumbPage>
                    </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>
            <div className="flex items-center justify-between border-t border-default px-6 py-3">
                <div className="flex items-center gap-4">
                    <Avatar id={user.user_id.toString()} className="size-16" />
                    <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                            <span className="text-lg font-semibold text-strong">{user.first_name} {user.last_name}</span>
                            <Badge variant="secondary"># {user.user_id}</Badge>
                            <Badge variant="success">Active</Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-secondary">
                            <Badge variant="default">{user.role}</Badge>
                            <span className="flex items-center gap-1">
                                <Mail className="size-4" />
                                {user.email}
                            </span>
                            <span className="flex items-center gap-1">
                                <Phone className="size-4" />
                                {user.phone}
                            </span>
                            <span>{user.gender}</span>
                        </div>
                        <div className="text-sm text-secondary">
                            {user.facility}
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm">
                        Deactivate
                    </Button>
                    <Button variant="destructive" size="sm">
                        Delete
                    </Button>
                </div>
            </div>
            <Tabs defaultValue="profile" className="border-t border-default gap-0">
                <TabsList>
                    <TabsTrigger value="profile">Profile</TabsTrigger>
                    <TabsTrigger value="availability">Availability</TabsTrigger>
                </TabsList>
                <TabsContent value="profile">
                    <ProfileContent />
                </TabsContent>
                <TabsContent value="availability">
                    <AvailabilityContent />
                </TabsContent>
            </Tabs>
        </div>
    );
}
