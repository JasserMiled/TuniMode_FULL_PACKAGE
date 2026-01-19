"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthHeader from "@/src/components/AuthHeader";
import { useAuth } from "@/src/context/AuthContext";
import LoginForm from "./LoginForm";
import LoginHeader from "./LoginHeader";
import { useLoginForm } from "./hooks/useLoginForm";
import { useLoginValidation } from "./hooks/useLoginValidation";

export default function LoginPage() {
  const { login, loading } = useAuth();
  const router = useRouter();
  const { values, updateField, reset } = useLoginForm();
  const { error: validationError, validate, clearError } =
    useLoginValidation();
  const [authError, setAuthError] = useState<string | null>(null);

  const handleSubmit = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setAuthError(null);

      if (!validate(values)) {
        return;
      }

      const ok = await login(values.email, values.password, values.rememberMe);

      if (!ok) {
        setAuthError("Identifiants invalides");
        return;
      }

      clearError();
      reset();
      router.push("/");
    },
    [clearError, login, reset, router, validate, values]
  );

  const handleChange = useCallback(
    (name: keyof typeof values, value: string | boolean) => {
      setAuthError(null);
      clearError();
      updateField(name, value);
    },
    [clearError, updateField]
  );

  const errorMessage = authError ?? validationError;

  return (
    <>
      <AuthHeader />

      <main className="min-h-screen flex items-center justify-center bg-background px-4">
        <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8 space-y-6">
          <LoginHeader error={errorMessage} />

          <LoginForm
            values={values}
            onChange={handleChange}
            onSubmit={handleSubmit}
            loading={loading}
          />

          <p className="text-sm text-center text-gray-600">
            Pas de compte ?{" "}
            <Link
              href="/auth/register"
              className="text-[#660033] font-semibold hover:underline"
            >
              Créer un compte
            </Link>
          </p>
        </div>
      </main>
    </>
  );
}
