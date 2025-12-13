import { useEffect, useRef } from "react";
import { Observer } from "mobx-react-lite";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/ui/components/card";
import { Button } from "@/ui/components/button";
import { CheckCircle2, XCircle, Loader2, CreditCard, AlertCircle } from "lucide-react";
import type { PaymentViewProps } from "./models";
import { PaymentStore } from "./store";
import { PaymentContext, usePaymentStore } from "./context";

//#region Main View
/**
 * PaymentView - Reusable, source-agnostic payment component
 * 
 * Accepts all configuration externally (razorpayKey, orderId, prefill, theme).
 * Can be used from URL params or programmatically from any component.
 * 
 * All logic is handled by PaymentStore; this view only renders UI.
 */
export default function PaymentView(props: PaymentViewProps) {
    const storeRef = useRef<PaymentStore | null>(null);

    // Create store instance with external params
    if (!storeRef.current) {
        storeRef.current = new PaymentStore(props);
    }
    const store = storeRef.current;

    // Load SDK on mount
    useEffect(() => {
        store.loadSdk();
        return () => store.dispose();
    }, [store]);

    return (
        <PaymentContext.Provider value={store}>
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
                <Observer>
                    {() => (
                        <>
                            {store.isLoading && <LoadingView />}
                            {store.isReady && <PayButtonView />}
                            {store.isProcessing && <ProcessingView />}
                            {store.isSuccess && <SuccessView />}
                            {store.isFailure && <FailureView />}
                        </>
                    )}
                </Observer>
            </div>
        </PaymentContext.Provider>
    );
}
//#endregion

//#region Loading View
function LoadingView() {
    return (
        <Card className="w-full max-w-md border-slate-700 bg-slate-800/50 backdrop-blur-sm">
            <CardContent className="flex flex-col items-center justify-center py-12">
                <Loader2 className="h-12 w-12 animate-spin text-indigo-500" />
                <p className="mt-4 text-slate-400">Loading payment gateway...</p>
            </CardContent>
        </Card>
    );
}
//#endregion

//#region Pay Button View
function PayButtonView() {
    const store = usePaymentStore();

    return (
        <Observer>
            {() => (
                <Card className="w-full max-w-md border-slate-700 bg-slate-800/50 backdrop-blur-sm">
                    <CardHeader className="text-center">
                        <div 
                            className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full"
                            style={{ backgroundColor: `${store.themeColor}20` }}
                        >
                            <CreditCard className="h-8 w-8" style={{ color: store.themeColor }} />
                        </div>
                        <CardTitle className="text-xl text-white">Complete Payment</CardTitle>
                    </CardHeader>
                    <CardContent className="text-center">
                        <p className="text-slate-400">
                            Click below to proceed with your payment securely via Razorpay.
                        </p>
                        <div className="mt-4 rounded-lg bg-slate-700/50 p-3">
                            <p className="text-xs text-slate-500">Order ID</p>
                            <p className="font-mono text-sm text-slate-300">{store.orderId}</p>
                        </div>
                        {store.prefill.name && (
                            <div className="mt-2 rounded-lg bg-slate-700/50 p-3">
                                <p className="text-xs text-slate-500">Customer</p>
                                <p className="text-sm text-slate-300">{store.prefill.name}</p>
                            </div>
                        )}
                    </CardContent>
                    <CardFooter>
                        <Button
                            onClick={() => store.initiatePayment()}
                            className="w-full font-semibold py-6 text-lg text-white transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                            style={{ 
                                backgroundColor: store.themeColor,
                            }}
                        >
                            Pay Now
                        </Button>
                    </CardFooter>
                </Card>
            )}
        </Observer>
    );
}
//#endregion

//#region Processing View
function ProcessingView() {
    const store = usePaymentStore();

    return (
        <Card className="w-full max-w-md border-slate-700 bg-slate-800/50 backdrop-blur-sm">
            <CardContent className="flex flex-col items-center justify-center py-12">
                <Loader2 className="h-12 w-12 animate-spin" style={{ color: store.themeColor }} />
                <p className="mt-4 text-slate-400">Processing payment...</p>
                <p className="mt-2 text-sm text-slate-500">Please complete the payment in the popup</p>
            </CardContent>
        </Card>
    );
}
//#endregion

//#region Success View
function SuccessView() {
    const store = usePaymentStore();
    const data = store.successData!;

    return (
        <Card className="w-full max-w-md border-emerald-500/20 bg-slate-800/50 backdrop-blur-sm">
            <CardHeader className="text-center">
                <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10 animate-in zoom-in duration-300">
                    <CheckCircle2 className="h-10 w-10 text-emerald-500" />
                </div>
                <CardTitle className="text-2xl text-white">Payment Successful!</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                <DetailRow label="Payment ID" value={data.razorpay_payment_id} />
                <DetailRow label="Order ID" value={data.razorpay_order_id} />
                <DetailRow label="Signature" value={data.razorpay_signature} truncate />
            </CardContent>
            <CardFooter>
                <Button
                    onClick={() => window.close()}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-4"
                >
                    Done
                </Button>
            </CardFooter>
        </Card>
    );
}
//#endregion

//#region Failure View
function FailureView() {
    const store = usePaymentStore();
    const data = store.failureData;
    
    // Determine error type for specialized UI
    const isAlreadyPaid = data?.code === "ORDER_ALREADY_PAID";
    const isExpired = data?.code === "ORDER_EXPIRED";
    const isNotFound = data?.code === "ORDER_NOT_FOUND";
    
    // Already paid orders should show a success-like info message
    if (isAlreadyPaid) {
        return <AlreadyPaidView description={data?.description} />;
    }
    
    // Expired orders show a warning
    if (isExpired) {
        return <OrderExpiredView description={data?.description} />;
    }
    
    // Not found orders
    if (isNotFound) {
        return <OrderNotFoundView description={data?.description} />;
    }

    // Generic failure
    return (
        <Card className="w-full max-w-md border-red-500/20 bg-slate-800/50 backdrop-blur-sm">
            <CardHeader className="text-center">
                <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-red-500/10 animate-in zoom-in duration-300">
                    <XCircle className="h-10 w-10 text-red-500" />
                </div>
                <CardTitle className="text-2xl text-white">Payment Failed</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
                {data ? (
                    <div className="space-y-3">
                        <p className="text-red-400">{data.description}</p>
                        <div className="rounded-lg bg-slate-700/50 p-3 text-left space-y-2">
                            <DetailRow label="Error Code" value={data.code} />
                            <DetailRow label="Reason" value={data.reason} />
                        </div>
                    </div>
                ) : (
                    <p className="text-slate-400">
                        Something went wrong. Please try again.
                    </p>
                )}
            </CardContent>
            <CardFooter>
                <Button
                    onClick={() => store.retry()}
                    className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-4"
                >
                    Retry Payment
                </Button>
            </CardFooter>
        </Card>
    );
}
//#endregion

//#region Already Paid View
function AlreadyPaidView({ description }: { description?: string }) {
    return (
        <Card className="w-full max-w-md border-blue-500/20 bg-slate-800/50 backdrop-blur-sm">
            <CardHeader className="text-center">
                <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-blue-500/10 animate-in zoom-in duration-300">
                    <CheckCircle2 className="h-10 w-10 text-blue-500" />
                </div>
                <CardTitle className="text-2xl text-white">Already Paid</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
                <p className="text-blue-400">
                    {description || "This order has already been paid."}
                </p>
                <p className="mt-3 text-sm text-slate-400">
                    No further action is required. You can close this page.
                </p>
            </CardContent>
            <CardFooter>
                <Button
                    onClick={() => window.close()}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-4"
                >
                    Close
                </Button>
            </CardFooter>
        </Card>
    );
}
//#endregion

//#region Order Expired View
function OrderExpiredView({ description }: { description?: string }) {
    return (
        <Card className="w-full max-w-md border-amber-500/20 bg-slate-800/50 backdrop-blur-sm">
            <CardHeader className="text-center">
                <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-amber-500/10 animate-in zoom-in duration-300">
                    <AlertCircle className="h-10 w-10 text-amber-500" />
                </div>
                <CardTitle className="text-2xl text-white">Order Expired</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
                <p className="text-amber-400">
                    {description || "This order has expired."}
                </p>
                <p className="mt-3 text-sm text-slate-400">
                    Please create a new order to proceed with payment.
                </p>
            </CardContent>
            <CardFooter>
                <Button
                    onClick={() => window.close()}
                    className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold py-4"
                >
                    Close
                </Button>
            </CardFooter>
        </Card>
    );
}
//#endregion

//#region Order Not Found View
function OrderNotFoundView({ description }: { description?: string }) {
    return (
        <Card className="w-full max-w-md border-slate-500/20 bg-slate-800/50 backdrop-blur-sm">
            <CardHeader className="text-center">
                <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-slate-500/10 animate-in zoom-in duration-300">
                    <AlertCircle className="h-10 w-10 text-slate-400" />
                </div>
                <CardTitle className="text-2xl text-white">Order Not Found</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
                <p className="text-slate-400">
                    {description || "The order could not be found."}
                </p>
                <p className="mt-3 text-sm text-slate-500">
                    Please verify the order ID and try again.
                </p>
            </CardContent>
            <CardFooter>
                <Button
                    onClick={() => window.close()}
                    className="w-full bg-slate-600 hover:bg-slate-700 text-white font-semibold py-4"
                >
                    Close
                </Button>
            </CardFooter>
        </Card>
    );
}
//#endregion

//#region Detail Row
function DetailRow({ label, value, truncate }: { label: string; value: string; truncate?: boolean }) {
    return (
        <div className="rounded-lg bg-slate-700/50 p-3">
            <p className="text-xs text-slate-500">{label}</p>
            <p className={`font-mono text-sm text-slate-300 ${truncate ? "truncate" : ""}`}>
                {value}
            </p>
        </div>
    );
}
//#endregion
