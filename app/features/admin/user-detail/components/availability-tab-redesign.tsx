import * as React from "react";
import { Badge } from "@/ui/components/badge";
import { Button } from "@/ui/components/button";
import { EasyPagination } from "@/ui/components/pagination";
import { Separator } from "@/ui/components/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/ui/components/tabs";
import { Clock, Edit, Trash2, Calendar, RefreshCcw, Coffee, CheckCircle2, XCircle } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useUserAvailabilityStore } from "../availability/context";
import { DayOfWeek, DAY_OF_WEEK_LABELS, DAY_OF_WEEK_ORDER, type AvailabilityItem } from "@/domain/usermgmt/models/availability-models";
import type { NonWorkingDayItem } from "@/domain/usermgmt/models/non-working-day-models";
import { Center } from "@/ui/components/center";
import { Spinner } from "@/ui/components/spinner";
import { EasyRetriableErrorState } from "@/features/shared/components/states/easy-retriable-error-state";
import { AppError } from "@/core/error/app-error";
import { AddAvailabilityDrawer } from "./add-availability-drawer";
import { AddNonAvailabilityDrawer } from "./add-non-availability-drawer";

// Modern Availability Card Component
function AvailabilityCard({ item }: { item: AvailabilityItem }) {
    return (
        <div className="bg-surface border border-default rounded-lg p-4 hover:shadow-md transition-shadow">
            {/* Header Row */}
            <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                    <div className="size-10 rounded-full bg-primary-100 flex items-center justify-center">
                        <Calendar className="size-5 text-primary-700" />
                    </div>
                    <div>
                        <h4 className="text-base-m font-semibold text-strong">{item.dayLabel}</h4>
                        <p className="text-sm text-secondary">{item.timeRange}</p>
                    </div>
                </div>
                <Badge variant={item.isActive ? "success" : "secondary"} className="text-xs">
                    {item.isActive ? (
                        <><CheckCircle2 className="size-3 mr-1" /> Active</>
                    ) : (
                        <><XCircle className="size-3 mr-1" /> Inactive</>
                    )}
                </Badge>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                    <div className="flex items-center gap-1.5 text-xs text-secondary mb-1">
                        <Clock className="size-3.5" />
                        <span className="font-medium">Slot Duration</span>
                    </div>
                    <p className="text-sm text-default font-medium">{item.slotDuration} minutes</p>
                </div>
                <div>
                    <div className="flex items-center gap-1.5 text-xs text-secondary mb-1">
                        <RefreshCcw className="size-3.5" />
                        <span className="font-medium">Recurring</span>
                    </div>
                    <p className="text-sm text-default font-medium">{item.isRecurring ? "Yes" : "No"}</p>
                </div>
            </div>

            {/* Break Slots */}
            {item.breakSlots.length > 0 && (
                <div className="mb-3">
                    <div className="flex items-center gap-1.5 text-xs text-secondary mb-2">
                        <Coffee className="size-3.5" />
                        <span className="font-medium">Break Times</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                        {item.breakSlots.map((breakSlot, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                                {breakSlot.start} - {breakSlot.end}
                            </Badge>
                        ))}
                    </div>
                </div>
            )}

            {/* Date Range */}
            <div className="mb-3">
                <div className="text-xs text-secondary mb-1">Effective Period</div>
                <p className="text-sm text-default">
                    {item.effectiveFrom.toLocaleDateString()} - {item.effectiveTo?.toLocaleDateString() || "Ongoing"}
                </p>
            </div>

            <Separator className="my-3" />

            {/* Actions */}
            <div className="flex gap-2">
                <Button variant="ghost" size="sm" className="flex-1">
                    <Edit className="size-4 mr-1.5" />
                    Edit
                </Button>
                <Button variant="ghost" size="sm">
                    <Trash2 className="size-4 text-error" />
                </Button>
            </div>
        </div>
    );
}

// Non-Working Day Card Component
function NonWorkingDayCard({ item }: { item: NonWorkingDayItem }) {
    return (
        <div className="bg-surface border border-default rounded-lg p-4 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                    <div className="size-10 rounded-full bg-error-100 flex items-center justify-center">
                        <XCircle className="size-5 text-error-700" />
                    </div>
                    <div>
                        <h4 className="text-base-m font-semibold text-strong">{item.formattedDate}</h4>
                        <p className="text-sm text-secondary">{item.typeLabel}</p>
                    </div>
                </div>
                {item.recurrenceLabel !== "None" && (
                    <Badge variant="outline" className="text-xs">
                        <RefreshCcw className="size-3 mr-1" />
                        {item.recurrenceLabel}
                    </Badge>
                )}
            </div>

            <p className="text-sm text-default mb-3">{item.description}</p>

            <Separator className="my-3" />

            <div className="flex gap-2">
                <Button variant="ghost" size="sm" className="flex-1">
                    <Edit className="size-4 mr-1.5" />
                    Edit
                </Button>
                <Button variant="ghost" size="sm">
                    <Trash2 className="size-4 text-error" />
                </Button>
            </div>
        </div>
    );
}

// Availability Section
function AvailabilitySection() {
    const store = useUserAvailabilityStore();

    return (
        <Observer>
            {() => {
                if (store.availabilityState.isLoading) {
                    return (
                        <div className="py-12">
                            <Center><Spinner /></Center>
                        </div>
                    );
                }

                if (store.availabilityState.isError) {
                    const appError = AppError.fromAny(store.availabilityState.error);
                    return (
                        <div className="py-6">
                            <EasyRetriableErrorState
                                error={appError}
                                onClickRetry={() => store.loadAvailability()}
                            />
                        </div>
                    );
                }

                if (!store.availabilityState.isLoaded) {
                    return null;
                }

                const items = store.availabilityItems;
                const pageInfo = store.availabilityPageInfo;

                return (
                    <div className="bg-surface border border-default rounded-lg shadow-sm">
                        {/* Header */}
                        <div className="px-6 py-4 flex items-center justify-between border-b border-default">
                            <div>
                                <h3 className="text-lg font-semibold text-strong">Weekly Schedule</h3>
                                <p className="text-sm text-secondary mt-0.5">
                                    Manage doctor availability and appointment slots
                                </p>
                            </div>
                            <AddAvailabilityDrawer />
                        </div>

                        {/* Content */}
                        <div className="p-6">
                            {items.length === 0 ? (
                                <div className="text-center py-12">
                                    <Calendar className="size-12 text-secondary mx-auto mb-3" />
                                    <h4 className="text-base-m font-medium text-default mb-2">
                                        No Availability Set
                                    </h4>
                                    <p className="text-sm text-secondary mb-4">
                                        Set up your weekly availability schedule to start accepting appointments
                                    </p>
                                    <AddAvailabilityDrawer />
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {items.map((item) => (
                                        <AvailabilityCard key={item.id} item={item} />
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Footer with Pagination */}
                        {pageInfo && pageInfo.totalPages > 1 && (
                            <div className="px-6 py-4 border-t border-default">
                                <EasyPagination
                                    totalPages={pageInfo.totalPages}
                                    currentPage={pageInfo.currentPage}
                                    onPageChange={(page) => store.changeAvailabilityPage(page)}
                                />
                            </div>
                        )}
                    </div>
                );
            }}
        </Observer>
    );
}

// Non-Working Days Section
function NonWorkingDaysSection() {
    const store = useUserAvailabilityStore();

    return (
        <Observer>
            {() => {
                if (store.nonWorkingDaysState.isLoading) {
                    return (
                        <div className="py-12">
                            <Center><Spinner /></Center>
                        </div>
                    );
                }

                if (store.nonWorkingDaysState.isError) {
                    const appError = AppError.fromAny(store.nonWorkingDaysState.error);
                    return (
                        <div className="py-6">
                            <EasyRetriableErrorState
                                error={appError}
                                onClickRetry={() => store.loadNonWorkingDays()}
                            />
                        </div>
                    );
                }

                if (!store.nonWorkingDaysState.isLoaded) {
                    return null;
                }

                const items = store.nonWorkingDaysItems;
                const pageInfo = store.nonWorkingDaysPageInfo;

                return (
                    <div className="bg-surface border border-default rounded-lg shadow-sm">
                        {/* Header */}
                        <div className="px-6 py-4 flex items-center justify-between border-b border-default">
                            <div>
                                <h3 className="text-lg font-semibold text-strong">Non-Working Days</h3>
                                <p className="text-sm text-secondary mt-0.5">
                                    Manage holidays, leaves, and clinic closures
                                </p>
                            </div>
                            <AddNonAvailabilityDrawer />
                        </div>

                        {/* Content */}
                        <div className="p-6">
                            {items.length === 0 ? (
                                <div className="text-center py-12">
                                    <XCircle className="size-12 text-secondary mx-auto mb-3" />
                                    <h4 className="text-base-m font-medium text-default mb-2">
                                        No Non-Working Days
                                    </h4>
                                    <p className="text-sm text-secondary mb-4">
                                        Add holidays, leaves, or clinic closure dates
                                    </p>
                                    <AddNonAvailabilityDrawer />
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {items.map((item) => (
                                        <NonWorkingDayCard key={item.id} item={item} />
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Footer with Pagination */}
                        {pageInfo && pageInfo.totalPages > 1 && (
                            <div className="px-6 py-4 border-t border-default">
                                <EasyPagination
                                    totalPages={pageInfo.totalPages}
                                    currentPage={pageInfo.currentPage}
                                    onPageChange={(page) => store.changeNonWorkingDaysPage(page)}
                                />
                            </div>
                        )}
                    </div>
                );
            }}
        </Observer>
    );
}

// Main Component
export function AvailabilityContentRedesign() {
    return (
        <div className="p-6">
            <Tabs defaultValue="availability" className="w-full">
                <TabsList className="grid grid-cols-2 w-fit mb-6">
                    <TabsTrigger value="availability">
                        <Calendar className="size-4 mr-2" />
                        Availability
                    </TabsTrigger>
                    <TabsTrigger value="non-working">
                        <XCircle className="size-4 mr-2" />
                        Non-Working Days
                    </TabsTrigger>
                </TabsList>
                <TabsContent value="availability">
                    <AvailabilitySection />
                </TabsContent>
                <TabsContent value="non-working">
                    <NonWorkingDaysSection />
                </TabsContent>
            </Tabs>
        </div>
    );
}
