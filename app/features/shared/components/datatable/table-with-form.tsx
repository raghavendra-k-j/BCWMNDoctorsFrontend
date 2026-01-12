import { Observer } from "mobx-react-lite";
import {
    Table,
    TableHeader,
    TableBody,
    TableHead,
    TableRow,
    TableCell,
} from "@/ui/components/table/table";

export interface TableWithFormColumn<T = any> {
    id: string;
    header: string;
    headerRenderFn?: () => React.ReactNode;
    width?: string;
    cellRender: (row: T, index: number) => React.ReactNode;
}

export interface TableWithFormProps<T> {
    columns: TableWithFormColumn<T>[];
    data: T[];
    className?: string;
}

export function TableWithForm<T = any>({ columns, data, className }: TableWithFormProps<T>) {
    return (
        <Observer>
            {() => (
                <div className={className}>
                    <Table>
                        <TableHeader className="bg-surface-container">
                            <TableRow className="border-b border-strong">
                                {columns.map((col) => (
                                    <TableHead
                                        key={col.id}
                                        className="px-3 py-2 text-left text-xs font-semibold text-on-surface"
                                        style={col.width ? { width: col.width } : undefined}
                                    >
                                        {col.headerRenderFn ? col.headerRenderFn() : col.header}
                                    </TableHead>
                                ))}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {data.map((row, index) => (
                                <TableRow key={index} className="border-b border-default last:border-b-0">
                                    {columns.map((col) => (
                                        <TableCell key={col.id} className="px-3 py-2">
                                            {col.cellRender(row, index)}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            )}
        </Observer>
    );
}
