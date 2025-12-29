import { Button } from "@/ui/components/button/button";
import { FileX } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

export default function NotFound() {
    const { t } = useTranslation('site');
    
    return (
        <div className="flex flex-col items-center justify-center min-h-screen px-4 text-center">
            <div className="mb-8">
                <FileX className="h-16 w-16 text-secondary mx-auto mb-6" />
                <h1 className="text-2xl font-bold mb-4">{t('notfound.title')}</h1>
                <p className="text-base text-secondary mb-8 max-w-md">
                    {t('notfound.description')}
                </p>
                <Link to="/">
                    <Button>{t('notfound.actions.home')}</Button>
                </Link>
            </div>
        </div>
    );
}

