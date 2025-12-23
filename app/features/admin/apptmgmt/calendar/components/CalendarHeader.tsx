import React from 'react';
import { Observer } from 'mobx-react-lite';
import { CalendarViewContext } from '../store';
import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from '@/features/shared/components/admin-containers/admin-page-header-container';
import { AdminPageCrumb } from '@/features/shared/components/admin-containers/admin-page-title';
import { CreateButton } from '@/features/shared/components/button/create-button';
import { SearchInput } from '@/ui/components/search-input';
import { adminNewAppointmentRoute } from '@/features/shared/routes/admin-routes';
import { CALENDAR_COLORS } from '../constants/colors';
import { CalendarDays, Filter, X } from 'lucide-react';
import { CalendarDoctorFilter } from './filters/CalendarDoctorFilter';
import { CalendarApptStatusFilter } from './filters/CalendarApptStatusFilter';
import { CalendarPaymentStatusFilter } from './filters/CalendarPaymentStatusFilter';

export default function CalendarHeader() {
    const store = React.useContext(CalendarViewContext)!;

    return (
        <>
            <AdminPageHeaderBar>
                <AdminTitleGroup>
                    <AdminPageCrumb
                        title="Appointments Calendar"
                        icon={CalendarDays}
                    />
                </AdminTitleGroup>

                <AdminActionsGroup className="flex-1 justify-end">
                    <SearchInput
                        className="w-full max-w-sm"
                        placeholder="Search appointment code"
                        onTextChanged={(text) => store.changeSearchQuery(text)}
                    />

                    {/* Doctor Filter - Only for Admins */}
                    <Observer>
                        {() => (
                            !store.isUserDoctor ? <CalendarDoctorFilter /> : null
                        )}
                    </Observer>

                    {/* Appointment Status Filter */}
                    <CalendarApptStatusFilter />

                    {/* Payment Status Filter */}
                    <CalendarPaymentStatusFilter />

                    <CreateButton
                        onClick={() => store.navigate(adminNewAppointmentRoute)}
                        text="New Appointment"
                    />
                </AdminActionsGroup>
            </AdminPageHeaderBar>

            {/* Error Display */}
            <Observer>
                {() => (
                    <>
                        {store.apptsListState.isError && (
                            <div className={`mx-6 mt-4 border px-4 py-4 rounded-lg shadow-sm ${CALENDAR_COLORS.error.banner}`}>
                                <div className="flex items-start gap-3">
                                    <div className="flex-1">
                                        <div className={`font-bold ${CALENDAR_COLORS.error.title}`}>Error: {store.apptsListState.error?.message}</div>
                                        {store.apptsListState.error?.description && (
                                            <div className={`mt-1 text-sm ${CALENDAR_COLORS.error.description}`}>{store.apptsListState.error.description}</div>
                                        )}
                                    </div>
                                    <button
                                        onClick={() => store.loadAppts()}
                                        className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${CALENDAR_COLORS.error.retryButton}`}
                                    >
                                        Retry
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </Observer>

            {/* Active Filters Display */}
            <Observer>
                {() => (
                    <>
                        {store.hasSearchOrFilters && (
                            <div className={`mx-0 mt-4 flex items-center gap-2 px-4 py-3 border rounded-lg mb-4 ${CALENDAR_COLORS.filter.activeBar}`}>
                                <Filter className={`w-4 h-4 ${CALENDAR_COLORS.filter.icon}`} />
                                <span className={`text-sm font-medium ${CALENDAR_COLORS.filter.activeLabel}`}>Active filters:</span>
                                <div className="flex items-center gap-2 flex-wrap">
                                    {store.searchQuery && (
                                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${CALENDAR_COLORS.filter.badge}`}>
                                            Search: "{store.searchQuery}"
                                            <button
                                                type="button"
                                                aria-label="Clear search"
                                                onClick={() => store.changeSearchQuery('')}
                                                className={CALENDAR_COLORS.filter.badgeClose}
                                            >
                                                <X className="w-3 h-3" />
                                            </button>
                                        </span>
                                    )}
                                    {store.apptStatusFilter.length > 0 && (
                                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${CALENDAR_COLORS.filter.badge}`}>
                                            Status: {store.apptStatusFilter.map(s => s.label).join(', ')}
                                            <button
                                                type="button"
                                                aria-label="Clear status filter"
                                                onClick={() => store.changeApptStatusFilter([])}
                                                className={CALENDAR_COLORS.filter.badgeClose}
                                            >
                                                <X className="w-3 h-3" />
                                            </button>
                                        </span>
                                    )}
                                    {store.doctorFilter && (
                                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${CALENDAR_COLORS.filter.badge}`}>
                                            Doctor: {store.doctors.find(d => d.id === store.doctorFilter)?.doctorName || 'Unknown'}
                                            <button
                                                type="button"
                                                aria-label="Clear doctor filter"
                                                onClick={() => store.changeDoctorFilter(null)}
                                                className={CALENDAR_COLORS.filter.badgeClose}
                                            >
                                                <X className="w-3 h-3" />
                                            </button>
                                        </span>
                                    )}
                                    {store.paymentStatusFilter.length > 0 && (
                                        <span className={`inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${CALENDAR_COLORS.filter.badge}`}>
                                            Payment: {store.paymentStatusFilter.map(s => s.label).join(', ')}
                                            <button
                                                type="button"
                                                aria-label="Clear payment filter"
                                                onClick={() => store.changePaymentStatusFilter([])}
                                                className={CALENDAR_COLORS.filter.badgeClose}
                                            >
                                                <X className="w-3 h-3" />
                                            </button>
                                        </span>
                                    )}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </Observer>
        </>
    );
}
