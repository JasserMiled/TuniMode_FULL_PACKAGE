"use client";

import AuthFormHeader from "@/src/components/ui/AuthFormHeader";

type LoginHeaderProps = {
  error?: string | null;
};

const LoginHeader = ({ error }: LoginHeaderProps) => {
  return (
    <AuthFormHeader
      title="Connexion"
      error={error}
      titleClassName="text-center"
      errorClassName="text-center"
    />
  );
};

export default LoginHeader;
