"use client";

type Props = {
  rating: number;
  max?: number;
  size?: "sm" | "md";
  showValue?: boolean;
};

export default function RatingStars({
  rating,
  max = 5,
  size = "sm",
  showValue = false,
}: Props) {
  const starSize = size === "md" ? "text-base" : "text-sm";

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1">
        {Array.from({ length: max }).map((_, i) => {
          const diff = rating - i;

          if (diff >= 1) {
            return (
              <span key={i} className={`${starSize} text-yellow-500`}>
                ⭐
              </span>
            );
          }

          if (diff >= 0.5) {
            return (
              <span key={i} className={`${starSize} text-yellow-400`}>
                ⭐
              </span>
            );
          }

          return (
            <span key={i} className={`${starSize} text-gray-300`}>
              ⭐
            </span>
          );
        })}
      </div>

      {showValue && (
        <span className="text-xs text-neutral-500">
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
}
