export enum StaffListRouteType {
    STAFFS = 'staffs',
    DOCTORS = 'doctors',
}

export function findRouteTypeFromPath(path: string): StaffListRouteType {
    const segments = path.split('/').filter(Boolean);
    for (const segment of segments) {
        if (segment === StaffListRouteType.DOCTORS) {
            return StaffListRouteType.DOCTORS;
        }
        if (segment === StaffListRouteType.STAFFS) {
            return StaffListRouteType.STAFFS;
        }
    }
    return StaffListRouteType.STAFFS;
}
