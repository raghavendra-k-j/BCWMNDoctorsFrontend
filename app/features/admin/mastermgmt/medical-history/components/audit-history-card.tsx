import { History } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/ui/components/card/card';
import { formatDateTime } from '@/core/utils/date-fmt';

interface AuditHistoryCardProps {
    createdAt?: string;
    createdBy?: string;
    updatedAt?: string;
    updatedBy?: string;
    inactivatedAt?: string;
}

const AuditItem = ({ label, value, date }: { label: string; value?: string; date?: string }) => (
    <div className="flex flex-col gap-0.5">
        <div className="text-[10px] text-slate-600 font-bold uppercase tracking-tight">{label}</div>
        <div className="text-xs text-slate-900 font-bold">{value || '-'}</div>
        <div className="text-[10px] text-slate-500 italic">
            {date ? formatDateTime(new Date(date)) : '-'}
        </div>
    </div>
);

export const AuditHistoryCard = ({
    createdAt,
    createdBy,
    updatedAt,
    updatedBy,
    inactivatedAt
}: AuditHistoryCardProps) => {
    return (
        <Card className="bg-slate-50 border-slate-100 shadow-none gap-4 py-4">
            <CardHeader className="px-4 pb-0 items-center flex-row gap-2 border-none">
                <History className="h-3.5 w-3.5 text-slate-600" />
                <CardTitle className="text-[10px] font-bold text-slate-600 uppercase tracking-tight">
                    Audit History
                </CardTitle>
            </CardHeader>
            <CardContent className="px-4 grid grid-cols-2 gap-y-4 gap-x-6">
                <AuditItem label="Created By" value={createdBy} date={createdAt} />
                <AuditItem label="Last Updated" value={updatedBy} date={updatedAt} />
                <div className={inactivatedAt ? "col-span-2 p-2.5 rounded-lg bg-red-50 border border-red-100 flex items-center justify-between" : "col-span-2"}>
                    <div className={inactivatedAt ? "text-[10px] text-red-600 font-bold uppercase" : "text-[10px] text-slate-600 font-bold uppercase tracking-tight"}>
                        Inactivated At
                    </div>
                    <div className={inactivatedAt ? "text-xs text-red-700 font-medium" : "text-xs text-slate-900 font-bold"}>
                        {inactivatedAt ? formatDateTime(new Date(inactivatedAt)) : '-'}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};
