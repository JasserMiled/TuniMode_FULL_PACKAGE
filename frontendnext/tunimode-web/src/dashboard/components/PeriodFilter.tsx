import { DashboardPeriod } from "../services/dashboardTypes";

type PeriodOption = {
  key: DashboardPeriod;
  label: string;
};

type PeriodFilterProps = {
  period: DashboardPeriod;
  options: PeriodOption[];
  onChange: (period: DashboardPeriod) => void;
};

export default function PeriodFilter({
  period,
  options,
  onChange,
}: PeriodFilterProps) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="text-neutral-600">Période :</span>
      {options.map((option) => (
        <button
          key={option.key}
          onClick={() => onChange(option.key)}
          className={`px-3 py-1 rounded-md border ${
            period === option.key
              ? "bg-blue-50 border-blue-500 text-blue-700"
              : "bg-white border-neutral-200"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
