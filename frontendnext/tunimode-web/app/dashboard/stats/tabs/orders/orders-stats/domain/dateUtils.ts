import { OrdersPeriod } from "./types";

export const getTodayUtc = () => {
  const now = new Date();
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );
};

export const formatLabel = (date: Date, mode: "day" | "month" | "year") => {
  const y = date.getUTCFullYear();
  const m = `${date.getUTCMonth() + 1}`.padStart(2, "0");
  const d = `${date.getUTCDate()}`.padStart(2, "0");

  if (mode === "day") return `${y}-${m}-${d}`;
  if (mode === "month") return `${y}-${m}`;
  return `${y}`;
};

export const getPeriodLabels = (
  period: Exclude<OrdersPeriod, "all">,
  cursorDate: Date
) => {
  if (period === "day") {
    const year = cursorDate.getUTCFullYear();
    const month = cursorDate.getUTCMonth();
    const start = new Date(Date.UTC(year, month, 1));
    const end = new Date(Date.UTC(year, month + 1, 0));
    const cursor = new Date(start.getTime());
    const labels: string[] = [];

    while (cursor <= end) {
      labels.push(formatLabel(cursor, "day"));
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
    return labels;
  }

  if (period === "month") {
    const year = cursorDate.getUTCFullYear();
    return Array.from({ length: 12 }, (_, index) =>
      formatLabel(new Date(Date.UTC(year, index, 1)), "month")
    );
  }

  const year = cursorDate.getUTCFullYear();
  return [formatLabel(new Date(Date.UTC(year, 0, 1)), "year")];
};

export const getViewLabel = (period: OrdersPeriod, cursorDate: Date) => {
  if (period === "day") {
    return cursorDate.toLocaleDateString("fr-FR", {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    });
  }
  if (period === "month" || period === "year") {
    return `${cursorDate.getUTCFullYear()}`;
  }
  return "toute la période";
};

export const getPeriodLabel = (period: OrdersPeriod, viewLabel: string) =>
  ({
    day: `le mois de ${viewLabel}`,
    month: `l'année ${viewLabel}`,
    year: `l'année ${viewLabel}`,
    all: "toute la période",
  })[period];

export const getNextCursorDate = (
  period: OrdersPeriod,
  cursorDate: Date,
  direction: -1 | 1
) => {
  if (period === "day") {
    return new Date(
      Date.UTC(
        cursorDate.getUTCFullYear(),
        cursorDate.getUTCMonth() + direction,
        1
      )
    );
  }
  if (period === "month" || period === "year") {
    return new Date(
      Date.UTC(cursorDate.getUTCFullYear() + direction, 0, 1)
    );
  }
  return cursorDate;
};
