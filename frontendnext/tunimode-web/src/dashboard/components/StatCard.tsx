import { ReactNode } from "react";

type StatCardProps = {
  label: string;
  value: ReactNode;
  description?: string;
};

export default function StatCard({ label, value, description }: StatCardProps) {
  return (
    <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-3">
      <p className="text-sm text-neutral-500">{label}</p>
      <p className="text-lg font-semibold text-neutral-800">{value}</p>
      {description && (
        <p className="text-xs text-neutral-500">{description}</p>
      )}
    </div>
  );
}
