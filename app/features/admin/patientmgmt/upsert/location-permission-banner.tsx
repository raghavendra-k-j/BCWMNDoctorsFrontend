import { Observer } from "mobx-react-lite";
import { type PatientUpsertStore } from "./store";

export function LocationPermissionBanner({ store }: { store: PatientUpsertStore }) {
    return (
        <Observer>
            {() => {
                const { locationState, locationErrorMsg, locationAccuracy } = store;

                // Don't show anything if idle
                if (locationState === "idle") return null;

                let type = "info";
                let title = "";
                let sub = "";
                let icon = null;
                let showAllowBtn = false;

                if (locationState === "checking") {
                    type = "info";
                    title = "Checking location permission…";
                    sub = "Verifying your browser's location access.";
                    icon = <div className="h-4.5 w-4.5 border-2 rounded-full animate-spin border-[var(--color-primary-200)] border-t-[var(--color-primary-600)]" />;
                } else if (locationState === "loading") {
                    type = "info";
                    title = "Fetching your location…";
                    sub = "Hang on — we're retrieving your current coordinates.";
                    icon = <div className="h-4.5 w-4.5 border-2 rounded-full animate-spin border-[var(--color-primary-200)] border-t-[var(--color-primary-600)]" />;
                } else if (locationState === "prompt") {
                    type = "warning";
                    title = "Location access needed";
                    sub = "Auto-fill works with your GPS. Allow access below to prefill your address instantly.";
                    showAllowBtn = true;
                    icon = (
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                            <circle cx="10" cy="10" r="8.5" stroke="var(--color-warning-600)" strokeWidth="1.4" />
                            <path d="M10 6v4.5" stroke="var(--color-warning-600)" strokeWidth="1.6" strokeLinecap="round" />
                            <circle cx="10" cy="13.75" r="0.85" fill="var(--color-warning-600)" />
                        </svg>
                    );
                } else if (locationState === "success") {
                    type = "success";
                    title = "Address auto-filled from your location";
                    sub = "Fields have been pre-filled using your GPS position. You can edit them anytime.";
                    icon = (
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                            <circle cx="10" cy="10" r="8.5" stroke="var(--color-success-600)" strokeWidth="1.4" />
                            <path d="M6.5 10.5l2.5 2.5 4.5-5" stroke="var(--color-success-600)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    );
                } else if (locationState === "denied") {
                    type = "danger";
                    title = "Location access is blocked";
                    sub = "Location permission is blocked for this page. Please enable it in your browser settings and refresh the page to use address auto-fill.";
                    icon = (
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                            <circle cx="10" cy="10" r="8.5" stroke="var(--color-error-600)" strokeWidth="1.4" />
                            <path d="M7 7l6 6M13 7l-6 6" stroke="var(--color-error-600)" strokeWidth="1.6" strokeLinecap="round" />
                        </svg>
                    );
                } else if (locationState === "error") {
                    type = "warning";
                    title = "Could not detect location";
                    sub = locationErrorMsg || "Something went wrong. Please fill in the form manually.";
                    icon = (
                        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                            <circle cx="10" cy="10" r="8.5" stroke="var(--color-warning-600)" strokeWidth="1.4" />
                            <path d="M10 6v4.5" stroke="var(--color-warning-600)" strokeWidth="1.6" strokeLinecap="round" />
                            <circle cx="10" cy="13.75" r="0.85" fill="var(--color-warning-600)" />
                        </svg>
                    );
                }

                const bannerClasses = {
                    info: "bg-[var(--color-primary-50)] border-[var(--color-primary-200)] text-[var(--color-primary-700)]",
                    success: "bg-[var(--color-success-50)] border-[var(--color-success-200)] text-[var(--color-success-700)]",
                    warning: "bg-[var(--color-warning-50)] border-[var(--color-warning-200)] text-[var(--color-warning-700)]",
                    danger: "bg-[var(--color-error-50)] border-[var(--color-error-200)] text-[var(--color-error-700)]"
                };

                const titleColors = {
                    info: "text-[var(--color-primary-700)]",
                    success: "text-[var(--color-success-700)]",
                    warning: "text-[var(--color-warning-700)]",
                    danger: "text-[var(--color-error-700)]"
                };

                return (
                    <div className={`mb-4 flex items-start gap-3 rounded-xl border p-3.5 transition-colors duration-300 ${bannerClasses[type as keyof typeof bannerClasses]}`}>
                        <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
                            {icon}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className={`mb-0.5 font-semibold text-[length:var(--text-sm-m)] ${titleColors[type as keyof typeof titleColors]}`}>{title}</p>
                            <p className="leading-relaxed text-[length:var(--text-sm-m)] text-secondary">{sub}</p>
                            {showAllowBtn && (
                                <button
                                    type="button"
                                    onClick={() => store.requestLocation()}
                                    className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg border-[1.5px] border-[var(--color-warning-600)] bg-transparent px-3.5 py-1.5 text-[length:var(--text-sm-m)] font-medium text-[var(--color-warning-700)] transition-colors hover:bg-[var(--color-warning-100)] active:scale-[0.98]"
                                >
                                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                                        <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.3" />
                                        <path d="M7 4.5v3l1.5 1" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                                    </svg>
                                    Allow location access
                                </button>
                            )}
                        </div>
                    </div>
                );
            }}
        </Observer>
    );
}
