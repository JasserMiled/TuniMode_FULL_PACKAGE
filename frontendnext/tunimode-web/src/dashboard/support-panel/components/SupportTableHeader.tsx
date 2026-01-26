type SupportTableHeaderProps = {
  columns: string[];
  sortBy?: string;
  sortDir: "asc" | "desc";
  onSort: (column: string) => void;
};

export default function SupportTableHeader({
  columns,
  sortBy,
  sortDir,
  onSort,
}: SupportTableHeaderProps) {
  return (
    <thead className="bg-neutral-100 text-left text-xs uppercase tracking-wide text-neutral-500">
      <tr>
        {columns.map((column) => (
          <th
            key={column}
            className="cursor-pointer px-4 py-3 font-semibold"
            onClick={() => onSort(column)}
          >
            <span className="flex items-center gap-2">
              {column}
              {sortBy === column && <span>{sortDir === "asc" ? "▲" : "▼"}</span>}
            </span>
          </th>
        ))}
      </tr>
    </thead>
  );
}
