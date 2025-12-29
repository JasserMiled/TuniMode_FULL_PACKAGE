"use client";

import { memo } from "react";

const HamburgerIcon = () => (
  <div className="flex flex-col items-center gap-[3px] text-current">
    <span className="block w-6 h-[2px] bg-current rounded-full" />
    <span className="block w-6 h-[2px] bg-current rounded-full" />
    <span className="block w-6 h-[2px] bg-current rounded-full" />
  </div>
);

type DesktopNavButtonProps = {
  onClick: () => void;
  ariaLabel: string;
  className?: string;
};

function DesktopNavButton({
  onClick,
  ariaLabel,
  className = "",
}: DesktopNavButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`p-3 hover:opacity-70 transition ${className}`}
      aria-label={ariaLabel}
    >
      <HamburgerIcon />
    </button>
  );
}

export default memo(DesktopNavButton);
