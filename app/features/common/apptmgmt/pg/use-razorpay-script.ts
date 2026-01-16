import { useEffect, useState } from 'react';

export const useRazorpayScript = () => {
    const [isLoaded, setIsLoaded] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        if (window.Razorpay) {
            setIsLoaded(true);
            return;
        }

        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        script.onload = () => setIsLoaded(true);
        script.onerror = () => setError(new Error('Failed to load Razorpay script'));

        document.body.appendChild(script);

        return () => {
            script.remove();
        };
    }, []);

    return { isLoaded, error };
};