import {
  STATUS_COLORS,
  formatStatus,
} from "../../../../utils/utilsStats";

type Props = {
  statusKeys: string[];
  totalsByStatus: Record<string, number>;
  onStatusClick: (status: string) => void;
};

export default function OrdersStatusCards({
  statusKeys,
  totalsByStatus,
  onStatusClick,
}: Props) {
  return (
    <div className="grid gap-3 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {statusKeys.map((status) => (
        <button
          key={status}
          type="button"
          onClick={() => onStatusClick(status)}
          className="rounded-lg border border-neutral-200 bg-neutral-50 p-2 text-left transition hover:border-neutral-300 hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 cursor-pointer"
        >
          {/* SAME LINE */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-neutral-600">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{
                  backgroundColor:
                    STATUS_COLORS[status.toLowerCase()] ?? "#9ca3af",
                }}
              />
              <span>{formatStatus(status)}</span>
            </div>

            <span className="text-lg font-semibold text-neutral-800">
              {totalsByStatus[status] ?? 0}
            </span>
          </div>
        </button>
      ))}
    </div>
  );
}
