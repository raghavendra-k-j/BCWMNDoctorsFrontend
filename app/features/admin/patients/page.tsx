import React from "react";
import { PatientsContext } from "./context";
import { PatientsStore } from "./store";
import { observer } from 'mobx-react-lite';
import { useNavigate } from 'react-router';
import { Button } from "@/ui/components/button";
import {
    Table,
    TableHeader,
    TableBody,
    TableHead,
    TableRow,
    TableCell,
} from "@/ui/components/table";
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "@/ui/components/pagination";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/ui/components/select";
import { Input } from "@/ui/components/input";
import { EasyAppbarPageLayout } from "@/features/admin-shell/components/easy-appbar-page-layout";
import { EasyAdminAppBarTitle } from "@/features/admin-shell/components/easy-admin-appbar";
import { Avatar } from "@/ui/components/avatar";
import {
    Users,
    Search,
    Edit,
    Plus
} from "lucide-react";

const PatientsPageContent: React.FC<{ store: PatientsStore }> = observer(({ store }) => {
    const navigate = useNavigate();

    const handleAddPatient = () => {
        navigate('/admin/upsertpatient');
    };

    const handleEditPatient = (patientId: string) => {
        navigate(`/admin/patients/${patientId}/profile`);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    return (
        <EasyAppbarPageLayout
            appBar={{
                startContent: <EasyAdminAppBarTitle>Patients</EasyAdminAppBarTitle>,
                endContent: (
                    <Button onClick={handleAddPatient} size="sm" className="flex items-center space-x-2">
                        <Plus className="w-4 h-4" />
                        <span>Add Patient</span>
                    </Button>
                )
            }}
            bodyClassName="bg-neutral-50"
        >
            <div className="space-y-4 p-4">
                {/* Filters and Search */}
                <div className="flex flex-col lg:flex-row gap-3">
                    <div className="flex-1">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <Input
                                type="text"
                                placeholder="Search patients by name, email, phone, or ID..."
                                value={store.searchQuery}
                                onChange={(e) => store.setSearchQuery(e.target.value)}
                                className="pl-10 h-9"
                            />
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <Select
                            value={store.selectedFilter}
                            onValueChange={(value) => store.setFilter(value as any)}
                        >
                            <SelectTrigger className="w-[140px] h-9">
                                <SelectValue placeholder="Filter patients" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Patients</SelectItem>
                                <SelectItem value="active">Active Only</SelectItem>
                                <SelectItem value="inactive">Inactive Only</SelectItem>
                                <SelectItem value="recent">Recent (30 days)</SelectItem>
                            </SelectContent>
                        </Select>
                        <Select
                            value={`${store.sortBy}-${store.sortOrder}`}
                            onValueChange={(value) => {
                                const [sortBy, sortOrder] = value.split('-');
                                store.setSort(sortBy as any);
                            }}
                        >
                            <SelectTrigger className="w-[140px] h-9">
                                <SelectValue placeholder="Sort by" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="name-asc">Name A-Z</SelectItem>
                                <SelectItem value="name-desc">Name Z-A</SelectItem>
                                <SelectItem value="lastVisit-desc">Recent Visit</SelectItem>
                                <SelectItem value="registrationDate-desc">Newest First</SelectItem>
                                <SelectItem value="totalVisits-desc">Most Visits</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

            {/* Patients Table */}
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                {store.paginatedPatients.length === 0 ? (
                    <div className="p-8 text-center">
                        <Users className="w-8 h-8 text-gray-400 mx-auto mb-3" />
                        <h3 className="text-sm font-medium text-gray-900 mb-2">No patients found</h3>
                        <p className="text-xs text-gray-600 mb-4">
                            {store.searchQuery || store.selectedFilter !== 'all'
                                ? 'Try adjusting your search or filters'
                                : 'Get started by adding your first patient'
                            }
                        </p>
                        <Button onClick={handleAddPatient} size="sm">
                            <Plus className="w-3 h-3 mr-1" />
                            Add Patient
                        </Button>
                    </div>
                ) : (
                    <div className="overflow-hidden">
                        <Table>
                            <TableHeader>
                                <TableRow className="h-10">
                                    <TableHead className="py-2">Patient</TableHead>
                                    <TableHead className="py-2">Contact</TableHead>
                                    <TableHead className="py-2">Age & Gender</TableHead>
                                    <TableHead className="py-2">Location</TableHead>
                                    <TableHead className="py-2">Status</TableHead>
                                    <TableHead className="py-2">Last Visit</TableHead>
                                    <TableHead className="py-2">Visits</TableHead>
                                    <TableHead className="text-right py-2">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {store.paginatedPatients.map((patient) => (
                                    <TableRow
                                        key={patient.id}
                                        className="cursor-pointer hover:bg-muted/50 h-12"
                                    >
                                        <TableCell className="py-2">
                                            <div className="flex items-center">
                                                <Avatar
                                                    id={patient.id}
                                                    name={`${patient.firstName} ${patient.lastName}`}
                                                    imageUrl={patient.profileImage}
                                                    sizeClass="w-8 h-8"
                                                    textSizeClass="text-xs"
                                                />
                                                <div className="ml-3">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {patient.firstName} {patient.lastName}
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        ID: {patient.id}
                                                    </div>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-2">
                                            <div className="text-sm text-gray-900">{patient.email}</div>
                                            <div className="text-xs text-gray-500">{patient.phone}</div>
                                        </TableCell>
                                        <TableCell className="py-2">
                                            <div className="text-sm text-gray-900">
                                                {new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear()} years
                                            </div>
                                            <div className="text-xs text-gray-500 capitalize">{patient.gender}</div>
                                        </TableCell>
                                        <TableCell className="py-2">
                                            <div className="text-sm text-gray-900">{patient.address.city}</div>
                                            <div className="text-xs text-gray-500">{patient.address.state}</div>
                                        </TableCell>
                                        <TableCell className="py-2">
                                            <span className={`inline-flex px-2 py-0.5 text-xs font-semibold rounded-full ${
                                                patient.status === 'active'
                                                    ? 'bg-green-100 text-green-800'
                                                    : patient.status === 'inactive'
                                                    ? 'bg-yellow-100 text-yellow-800'
                                                    : 'bg-red-100 text-red-800'
                                            }`}>
                                                {patient.status.charAt(0).toUpperCase() + patient.status.slice(1)}
                                            </span>
                                        </TableCell>
                                        <TableCell className="py-2 text-sm text-gray-500">
                                            {patient.lastVisit ? formatDate(patient.lastVisit) : 'Never'}
                                        </TableCell>
                                        <TableCell className="py-2 text-sm text-gray-900">
                                            {patient.totalVisits}
                                        </TableCell>
                                        <TableCell className="text-right py-2">
                                            <div className="flex justify-end space-x-1">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-7 w-7 p-0"
                                                    onClick={(e: React.MouseEvent) => {
                                                        e.stopPropagation();
                                                        handleEditPatient(patient.id);
                                                    }}
                                                >
                                                    <Edit className="w-3 h-3" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                )}
            </div>

            {/* Pagination */}
            {store.totalPages > 1 && (
                <div className="flex items-center justify-between px-1">
                    <div className="text-xs text-gray-600">
                        {store.filteredPatients.length} patients
                    </div>
                    <Pagination>
                        <PaginationContent>
                            <PaginationItem>
                                <PaginationPrevious
                                    onClick={() => store.currentPage > 1 && store.setPage(store.currentPage - 1)}
                                    className={`h-8 w-8 ${store.currentPage <= 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}`}
                                />
                            </PaginationItem>

                            {Array.from({ length: store.totalPages }, (_, i) => i + 1)
                                .filter(page => {
                                    const current = store.currentPage;
                                    return page === 1 || page === store.totalPages || (page >= current - 1 && page <= current + 1);
                                })
                                .map((page, index, array) => (
                                    <React.Fragment key={page}>
                                        {index > 0 && array[index - 1] !== page - 1 && (
                                            <PaginationItem>
                                                <PaginationEllipsis />
                                            </PaginationItem>
                                        )}
                                        <PaginationItem>
                                            <PaginationLink
                                                onClick={() => store.setPage(page)}
                                                isActive={store.currentPage === page}
                                                className="h-8 w-8 cursor-pointer"
                                            >
                                                {page}
                                            </PaginationLink>
                                        </PaginationItem>
                                    </React.Fragment>
                                ))}

                            <PaginationItem>
                                <PaginationNext
                                    onClick={() => store.currentPage < store.totalPages && store.setPage(store.currentPage + 1)}
                                    className={`h-8 w-8 ${store.currentPage >= store.totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}`}
                                />
                            </PaginationItem>
                        </PaginationContent>
                    </Pagination>
                </div>
            )}
        </div>
        </EasyAppbarPageLayout>
    );
});

export default function PatientsPage() {
    const storeRef = React.useRef<PatientsStore | null>(null);

    if (!storeRef.current) {
        storeRef.current = new PatientsStore();
    }

    return (
        <PatientsContext.Provider value={storeRef.current}>
            <PatientsPageContent store={storeRef.current} />
        </PatientsContext.Provider>
    );
}