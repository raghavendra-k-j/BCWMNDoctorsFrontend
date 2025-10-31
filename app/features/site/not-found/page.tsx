import { Button } from "@/ui/components/button/button";
import { FileX } from "lucide-react";
import { Link } from "react-router-dom";

export default function NotFound() {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen px-4 text-center">
            <div className="mb-8">
                <FileX className="h-16 w-16 text-secondary mx-auto mb-6" />
                <h1 className="text-2xl font-bold mb-4">This page doesn't exist</h1>
                <p className="text-base text-secondary mb-8 max-w-md">
                    The page you requested could not be found. This link might be broken, or the page may have been removed.
                </p>
                <Link to="/">
                    <Button>Go to main page</Button>
                </Link>
            </div>
        </div>
    );
}
