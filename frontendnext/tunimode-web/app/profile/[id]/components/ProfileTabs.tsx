"use client";

import TabMenu from "@/src/components/TabMenu";

export type ProfileTab = "annonces" | "avis";

interface ProfileTabsProps {
  activeTab: ProfileTab;
  onChange: (tab: ProfileTab) => void;
  showListingsTab: boolean;
}

export function ProfileTabs({
  activeTab,
  onChange,
  showListingsTab,
}: ProfileTabsProps) {
  return (
    <TabMenu
      activeKey={activeTab}
      onChange={onChange}
      tabs={[
        { key: "annonces", label: "Annonces", hidden: !showListingsTab },
        { key: "avis", label: "Avis" },
      ]}
    />
  );
}
