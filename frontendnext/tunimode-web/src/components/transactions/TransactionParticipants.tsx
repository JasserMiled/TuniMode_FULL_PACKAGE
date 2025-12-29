"use client";

import { memo } from "react";
import type { MouseEvent } from "react";
import UserRatingLink from "@/src/components/UserRatingLink";

type TransactionParticipantsProps = {
  label: string;
  userId?: number | null;
  fallbackName: string;
  missingLabel?: string;
  onStopPropagation: (event: MouseEvent<HTMLElement>) => void;
  wrapperClassName?: string;
  innerWrapperClassName?: string;
};

const TransactionParticipants = memo(function TransactionParticipants({
  label,
  userId,
  fallbackName,
  missingLabel,
  onStopPropagation,
  wrapperClassName,
  innerWrapperClassName,
}: TransactionParticipantsProps) {
  const content = userId ? (
    <>
      <span className="text-gray-600">{label}</span>
      <UserRatingLink
        userId={userId}
        fallbackName={fallbackName}
        className="inline-flex items-center gap-1 underline"
      />
    </>
  ) : (
    <span className="text-gray-400 italic">{missingLabel}</span>
  );

  return (
    <div
      className={`text-sm mt-1 inline-flex items-center gap-1 ${wrapperClassName ?? ""}`}
      onClick={onStopPropagation}
    >
      {innerWrapperClassName ? (
        <div className={innerWrapperClassName} onClick={onStopPropagation}>
          {content}
        </div>
      ) : (
        content
      )}
    </div>
  );
});

export default TransactionParticipants;
