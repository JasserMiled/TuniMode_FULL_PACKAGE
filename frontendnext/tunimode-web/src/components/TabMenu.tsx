"use client";

import React from "react";

/* ===================== TYPES ===================== */

export type TabItem<T extends string> = {
  key: T;
  label: string;
  hidden?: boolean;
  disabled?: boolean;
};

export type TabMenuProps<T extends string> = {
  tabs?: TabItem<T>[];
  activeKey: T;
  onChange: (key: T) => void;
  className?: string;
};

/* ===================== COMPONENT ===================== */

export function TabMenu<T extends string>({
  tabs = [],
  activeKey,
  onChange,
  className = "",
}: TabMenuProps<T>) {
  const visibleTabs = tabs.filter((tab) => !tab.hidden);

  if (visibleTabs.length === 0) return null;

  return (
    <div
      className={`
        flex gap-2 border-b border-gray-200
        overflow-x-auto whitespace-nowrap
        scrollbar-hide
        ${className}
      `}
      role="tablist"
    >
      {visibleTabs.map((tab) => {
        const isActive = activeKey === tab.key;
        const isDisabled = tab.disabled;

        return (
          <button
            key={tab.key}
            role="tab"
            aria-selected={isActive}
            disabled={isDisabled}
            onClick={() => !isDisabled && onChange(tab.key)}
            className={`
              flex-shrink-0
              px-6 py-2 font-semibold transition
              ${
                isActive
                  ? "border-b-2 border-[#660033] text-[#660033]"
                  : "text-gray-500 hover:text-gray-800"
              }
              ${isDisabled ? "opacity-50 cursor-not-allowed" : ""}
            `}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

export default TabMenu;
