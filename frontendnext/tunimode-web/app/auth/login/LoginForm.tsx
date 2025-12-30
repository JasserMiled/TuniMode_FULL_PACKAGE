"use client";

import type { FormEvent } from "react";
import type { LoginFormValues } from "./hooks/useLoginForm";
import Button from "@/src/components/Button";
type LoginFormProps = {
  values: LoginFormValues;
  onChange: (name: keyof LoginFormValues, value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  loading: boolean;
};

const LoginForm = ({ values, onChange, onSubmit, loading }: LoginFormProps) => {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <input
        type="email"
        className="w-full border-b border-gray-300 focus:outline-none py-2"
        placeholder="E-mail"
        value={values.email}
        onChange={(event) => onChange("email", event.target.value)}
      />

      <input
        type="password"
        className="w-full border-b border-gray-300 focus:outline-none py-2"
        placeholder="Mot de passe"
        value={values.password}
        onChange={(event) => onChange("password", event.target.value)}
      />

      <Button
          size="md"
  variant="primary"
        disabled={loading}
        className="w-full bg-[#660033] text-white py-3 rounded-lg font-semibold"
      >
        {loading ? "Connexion..." : "Se connecter"}
      </Button>
    </form>
  );
};

export default LoginForm;
