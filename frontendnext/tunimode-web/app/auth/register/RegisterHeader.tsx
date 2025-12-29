"use client";

import AuthFormHeader from "@/src/components/ui/AuthFormHeader";

type RegisterHeaderProps = {
  error?: string | null;
};

const RegisterHeader = ({ error }: RegisterHeaderProps) => {
  return (
    <AuthFormHeader
      title="Créer un compte"
      error={error}
      className="text-center"
    />
  );
};

export default RegisterHeader;
