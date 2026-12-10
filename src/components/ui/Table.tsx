import type React from "react";

interface TableProps {
  columns: string[];
  rows: React.ReactNode[][];
  emptyText?: string;
}

/**
 * Reusable horizontally-scrollable data table.
 */
export function Table({ columns, rows, emptyText = "No records found" }: TableProps) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-sm overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="bg-gray-50 text-gray-500">
          <tr>
            {columns.map((column) => (
              <th key={column} className="px-5 py-4 whitespace-nowrap">
                {column}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="text-center py-8 text-gray-400">
                {emptyText}
              </td>
            </tr>
          ) : (
            rows.map((cells, idx) => (
              <tr key={idx} className="border-t hover:bg-gray-50">
                {cells.map((cell, cIdx) => (
                  <td key={cIdx} className="px-5 py-4 whitespace-nowrap">
                    {cell}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
