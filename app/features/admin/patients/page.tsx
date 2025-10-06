import React from "react";
import { PatientsContext } from "./context";
import { PatientsStore } from "./store";
import { observer } from 'mobx-react-lite';
import { useNavigate } from 'react-router';
import { Button } from "@/ui/components/button";
import {
    Users,
    UserCheck,
    UserPlus,
    Stethoscope,
    Search,
    Edit,
    Eye,
    Plus
} from "lucide-react";

const StatCard = ({ title, value, icon: Icon, color = "blue", subtitle }: {
    title: string;
    value: string | number;
    icon: any;
    color?: string;
    subtitle?: string;
}) => {
    const colorClasses = {
        blue: "bg-blue-50 text-blue-600 border-blue-200",
        green: "bg-green-50 text-green-600 border-green-200",
        orange: "bg-orange-50 text-orange-600 border-orange-200",
        red: "bg-red-50 text-red-600 border-red-200",
        purple: "bg-purple-50 text-purple-600 border-purple-200",
        emerald: "bg-emerald-50 text-emerald-600 border-emerald-200"
    };

    return (
        <div className={`p-6 rounded-lg border ${colorClasses[color as keyof typeof colorClasses]} bg-white`}>
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-gray-600">{title}</p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
                    {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
                </div>
                <div className={`p-3 rounded-full ${colorClasses[color as keyof typeof colorClasses]}`}>
                    <Icon className="w-6 h-6" />
                </div>
            </div>
        </div>
    );
};

const PatientsPageContent: React.FC<{ store: PatientsStore }> = observer(({ store }) => {
    const navigate = useNavigate();

    const handleAddPatient = () => {
        navigate('/admin/upsertpatient');
    };

    const handleEditPatient = (patientId: string) => {
        navigate(`/admin/upsertpatient/${patientId}`);
    };

    const handleViewPatient = (patientId: string) => {
        navigate(`/admin/patients/${patientId}`);
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'active': return 'bg-green-100 text-green-800';
            case 'inactive': return 'bg-yellow-100 text-yellow-800';
            case 'deceased': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    return (
        <div className="space-y-6 p-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Patients</h1>
                    <p className="text-gray-600 mt-1">Manage patient records and information</p>
                </div>
                <Button onClick={handleAddPatient} className="flex items-center space-x-2">
                    <Plus className="w-4 h-4" />
                    <span>Add Patient</span>
                </Button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Patients"
                    value={store.patientStats.total}
                    icon={Users}
                    color="blue"
                    subtitle="Registered patients"
                />
                <StatCard
                    title="Active Patients"
                    value={store.patientStats.active}
                    icon={UserCheck}
                    color="green"
                    subtitle="Currently active"
                />
                <StatCard
                    title="Recent Registrations"
                    value={store.patientStats.recent}
                    icon={UserPlus}
                    color="orange"
                    subtitle="Last 30 days"
                />
                <StatCard
                    title="Avg Visits per Patient"
                    value={store.patientStats.avgVisits}
                    icon={Stethoscope}
                    color="emerald"
                    subtitle="Average visits"
                />
            </div>

            {/* Filters and Search */}
            <div className="bg-white p-6 rounded-lg border border-gray-200">
                <div className="flex flex-col lg:flex-row gap-4">
                    <div className="flex-1">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <input
                                type="text"
                                placeholder="Search patients by name, email, phone, or ID..."
                                value={store.searchQuery}
                                onChange={(e) => store.setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>
                    </div>
                    <div className="flex gap-4">
                        <select
                            value={store.selectedFilter}
                            onChange={(e) => store.setFilter(e.target.value as any)}
                            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="all">All Patients</option>
                            <option value="active">Active Only</option>
                            <option value="inactive">Inactive Only</option>
                            <option value="recent">Recent (30 days)</option>
                        </select>
                        <select
                            value={`${store.sortBy}-${store.sortOrder}`}
                            onChange={(e) => {
                                const [sortBy, sortOrder] = e.target.value.split('-');
                                store.setSort(sortBy as any);
                            }}
                            className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="name-asc">Name A-Z</option>
                            <option value="name-desc">Name Z-A</option>
                            <option value="lastVisit-desc">Recent Visit</option>
                            <option value="registrationDate-desc">Newest First</option>
                            <option value="totalVisits-desc">Most Visits</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Patients Table */}
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                {store.filteredPatients.length === 0 ? (
                    <div className="p-12 text-center">
                        <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No patients found</h3>
                        <p className="text-gray-600 mb-6">
                            {store.searchQuery || store.selectedFilter !== 'all'
                                ? 'Try adjusting your search or filters'
                                : 'Get started by adding your first patient'
                            }
                        </p>
                        <Button onClick={handleAddPatient}>
                            <Plus className="w-4 h-4 mr-2" />
                            Add Patient
                        </Button>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Patient
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Contact
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Age & Gender
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Location
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Last Visit
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Visits
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {store.filteredPatients.map((patient) => (
                                    <tr key={patient.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => handleViewPatient(patient.id)}>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="flex-shrink-0 h-10 w-10">
                                                    <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                                                        <span className="text-sm font-medium text-blue-600">
                                                            {patient.firstName[0]}{patient.lastName[0]}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {patient.firstName} {patient.lastName}
                                                    </div>
                                                    <div className="text-sm text-gray-500">
                                                        ID: {patient.id}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">{patient.email}</div>
                                            <div className="text-sm text-gray-500">{patient.phone}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">
                                                {new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear()} years
                                            </div>
                                            <div className="text-sm text-gray-500 capitalize">{patient.gender}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">{patient.address.city}</div>
                                            <div className="text-sm text-gray-500">{patient.address.state}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                                patient.status === 'active'
                                                    ? 'bg-green-100 text-green-800'
                                                    : patient.status === 'inactive'
                                                    ? 'bg-yellow-100 text-yellow-800'
                                                    : 'bg-red-100 text-red-800'
                                            }`}>
                                                {patient.status.charAt(0).toUpperCase() + patient.status.slice(1)}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {patient.lastVisit ? formatDate(patient.lastVisit) : 'Never'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {patient.totalVisits}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex justify-end space-x-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={(e: React.MouseEvent) => {
                                                        e.stopPropagation();
                                                        handleEditPatient(patient.id);
                                                    }}
                                                >
                                                    <Edit className="w-4 h-4" />
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={(e: React.MouseEvent) => {
                                                        e.stopPropagation();
                                                        handleViewPatient(patient.id);
                                                    }}
                                                >
                                                    <Eye className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Results Summary */}
            {store.filteredPatients.length > 0 && (
                <div className="text-center text-sm text-gray-600">
                    Showing {store.filteredPatients.length} of {store.patients.length} patients
                </div>
            )}
        </div>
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