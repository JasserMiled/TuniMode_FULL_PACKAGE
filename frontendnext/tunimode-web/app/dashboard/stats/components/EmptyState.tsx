"use client";

type EmptyStateProps = {
  message: string;
  className?: string;
};

export default function EmptyState({ message, className }: EmptyStateProps) {
  return (
    <div
      className={`p-6 bg-white rounded-xl border border-dashed text-neutral-600${
        className ? ` ${className}` : ""
      }`}
    >
      {message}
    </div>
  );
}
