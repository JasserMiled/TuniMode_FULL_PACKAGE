"use client";

import TabMenu from "@/src/components/TabMenu";
import { Role } from "./domain/register";

type RegisterTabsProps = {
  role: Role;
  setRole: (role: Role) => void;
  clearError: () => void;
};

const RegisterTabs = ({ role, setRole, clearError }: RegisterTabsProps) => {
  return (
    <TabMenu<Role>
      activeKey={role}
      onChange={(nextRole) => {
        setRole(nextRole);
        clearError();
      }}
      tabs={[
        { key: "client", label: "Client" },
        { key: "seller", label: "Vendeur" },
      ]}
    />
  );
};

export default RegisterTabs;
