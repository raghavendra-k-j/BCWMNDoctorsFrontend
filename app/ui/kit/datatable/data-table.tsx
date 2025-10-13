import React from "react";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  type ColumnDef,
} from "@tanstack/react-table";

class UserItem {
  constructor(public id: number, public name: string) {}
}

function SimpleTable() {
  console.log("rendering simple table");
  return (
    <div>
      <h4>Simple Table</h4>
      <table border={1} cellPadding={4}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>1</td>
            <td>User 1</td>
          </tr>
          <tr>
            <td>2</td>
            <td>User 2</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

function DataTableDemo() {
  console.log("rendering data table demo");
  const useMemoized = false; // toggle this between true/false
  const [tick, setTick] = React.useState(0);

  const rawData = Array.from({ length: 100 }, (_, i) => new UserItem(i + 1, `User ${i + 1}`));

  const buildColumns = (): ColumnDef<UserItem>[] => [
    { id: "id", accessorFn: (r) => r.id, header: "ID", cell: (info) => info.getValue() },
    { id: "name", accessorFn: (r) => r.name, header: "Name", cell: (info) => info.getValue() },
  ];

  const columns = useMemoized ? React.useMemo(buildColumns, []) : buildColumns();
  const data = useMemoized ? React.useMemo(() => rawData, []) : rawData;

  const table = useReactTable({ data, columns, getCoreRowModel: getCoreRowModel() });

  return (
    <div style={{ fontFamily: "sans-serif", padding: 16 }}>
      <h4>Data Table Demo</h4>
      <h3>Tick: {tick}</h3>
      <table border={1} cellPadding={4}>
        <thead>
          {table.getHeaderGroups().map((hg) => (
            <tr key={hg.id}>
              {hg.headers.map((h) => (
                <th key={h.id}>
                  {flexRender(h.column.columnDef.header, h.getContext())}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id}>
              {row.getVisibleCells().map((cell) => (
                <td key={cell.id}>
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DataTable() {
  console.log("rendering data table");
  return (
    <div>
      Hello Data Table
    </div>
  );
}

export { DataTable };
