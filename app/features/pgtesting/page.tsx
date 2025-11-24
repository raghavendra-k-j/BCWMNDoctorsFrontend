import { useEffect, useState } from "react";

export default function PgTestingPage() {
    const [isScriptLoaded, setIsScriptLoaded] = useState(false);

    useEffect(() => {
        const existingScript = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');

        if (existingScript) {
            setIsScriptLoaded(true);
            return;
        }

        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.async = true;

        script.onload = () => {
            setIsScriptLoaded(true);
        };

        script.onerror = () => {
            console.error("Razorpay SDK failed to load");
            setIsScriptLoaded(false);
        };

        document.body.appendChild(script);

        return () => {
            if (script.parentNode) {
                script.parentNode.removeChild(script);
            }
        };
    }, []);

    const handlePayment = async () => {
        if (!isScriptLoaded) {
            alert("Razorpay SDK is still loading. Please wait.");
            return;
        }

        const options = {
            key: "rzp_test_RfxXxtymEhNaIH",
            currency: "INR",
            name: "Acme Corp",
            description: "Test Transaction",
            order_id: "order_RikmCJo1Jqu1mQ",
            handler: function (response: any) {
                console.log(response);
            },
            prefill: {
                name: "Customer Name",
                email: "customer@example.com",
                contact: "9999999999"
            },
            theme: {
                color: "#3399cc"
            }
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.open();
    };

    return (
        <div>
            <div className="h-vh">
                <button onClick={handlePayment} disabled={!isScriptLoaded}>
                    {isScriptLoaded ? "Pay Now" : "Loading..."}
                </button>
            </div>
        </div>
    );
}
