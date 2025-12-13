import { useParams } from "react-router-dom";
import PaymentView from "./view";
import { Card, CardContent, CardHeader, CardTitle } from "@/ui/components/card";
import { AlertCircle } from "lucide-react";

//#region Constants
// For production, this should come from environment variables
const RAZORPAY_KEY = "rzp_test_RfxXxtymEhNaIH";
//#endregion

/**
 * PayPage - URL Parameter Handler
 * 
 * Extracts orderId from URL path parameter and passes it to PaymentView.
 * This page only handles URL routing; PaymentView handles all payment logic.
 * 
 * Route: /pay/:orderId
 */
export default function PayPage() {
    const params = useParams<{ orderId: string }>();
    const orderId = params.orderId;

    if (!orderId) {
        return <OrderIdMissingView />;
    }

    return (
        <PaymentView 
            razorpayKey={RAZORPAY_KEY}
            orderId={orderId}
            // theme and prefill are optional - defaults will be used from constants
        />
    );
}

//#region Order ID Missing View
function OrderIdMissingView() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4">
            <Card className="w-full max-w-md border-red-500/20 bg-slate-800/50 backdrop-blur-sm">
                <CardHeader className="text-center">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10">
                        <AlertCircle className="h-8 w-8 text-red-500" />
                    </div>
                    <CardTitle className="text-xl text-white">Order ID Required</CardTitle>
                </CardHeader>
                <CardContent className="text-center">
                    <p className="text-slate-400">
                        Please provide a valid order ID in the URL to proceed with payment.
                    </p>
                    <p className="mt-4 text-sm text-slate-500">
                        Example: <code className="rounded bg-slate-700 px-2 py-1 text-slate-300">/pay/order_ABC123</code>
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
//#endregion
