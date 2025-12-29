"use client";

import { memo } from "react";

import TabMenu from "@/src/components/TabMenu";

type FavoritesTabKey = "listings" | "sellers";

type FavoritesTabsProps = {
  activeTab: FavoritesTabKey;
  onChange: (tab: FavoritesTabKey) => void;
};

const tabs = [
  { key: "listings" as const, label: "Annonces" },
  { key: "sellers" as const, label: "Vendeurs" },
];

const FavoritesTabsComponent = ({ activeTab, onChange }: FavoritesTabsProps) => {
  return (
    <TabMenu
      className="mb-6"
      activeKey={activeTab}
      onChange={onChange}
      tabs={tabs}
    />
  );
};

export const FavoritesTabs = memo(FavoritesTabsComponent);
