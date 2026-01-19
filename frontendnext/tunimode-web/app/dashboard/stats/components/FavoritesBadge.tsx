"use client";

type Props = {
  count: number;
};

export default function FavoritesBadge({ count }: Props) {
  return (
    <div className="ml-auto flex items-center gap-1 text-md font-medium text-[#660033]">
      {/* Heart SVG */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        className="w-4 h-4 fill-[#660033]"
      >
        <path d="M12 21s-6.716-4.635-9.192-7.11C.332 11.414.332 7.586 2.808 5.11c2.476-2.476 6.49-2.476 8.966 0L12 5.336l.226-.226c2.476-2.476 6.49-2.476 8.966 0 2.476 2.476 2.476 6.304 0 8.78C18.716 16.365 12 21 12 21z" />
      </svg>

      <span>{count}</span>
    </div>
  );
}
