import { useCallback, useEffect, useState } from "react";
import { getNextCursorDate, getTodayUtc } from "../domain/dateUtils";
import { OrdersPeriod } from "../domain/types";

export const usePeriodCursor = (period: OrdersPeriod) => {
  const [cursorDate, setCursorDate] = useState<Date>(getTodayUtc());

  useEffect(() => {
    setCursorDate(getTodayUtc());
  }, [period]);

  const handleCarouselMove = useCallback(
    (direction: -1 | 1) => {
      setCursorDate((current) =>
        getNextCursorDate(period, current, direction)
      );
    },
    [period]
  );

  return { cursorDate, handleCarouselMove };
};
