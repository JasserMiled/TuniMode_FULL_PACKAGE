"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthHeader from "@/src/components/AuthHeader";
import { useAuth } from "@/src/context/AuthContext";
import RegisterForm from "./RegisterForm";
import RegisterHeader from "./RegisterHeader";
import RegisterTabs from "./RegisterTabs";
import { useRegisterForm } from "./hooks/useRegisterForm";
import { useRegisterValidation } from "./hooks/useRegisterValidation";

export default function RegisterPage() {
  const router = useRouter();
  const { register, loading } = useAuth();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const { error, validate, clearError } = useRegisterValidation();

  const clearAllErrors = useCallback(() => {
    clearError();
    setSubmitError(null);
  }, [clearError]);

  const { values, updateField, setRole } = useRegisterForm({
    onResetError: clearAllErrors,
  });

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearAllErrors();

    if (!validate(values)) {
      return;
    }

    const result = await register({
      role: values.role,
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      phone: values.phone.trim(),
      password: values.password,
      confirmPassword: values.confirmPassword,
      profileName: values.role === "client" ? values.profileName.trim() : undefined,
      businessName: values.role === "seller" ? values.businessName.trim() : undefined,
      dateOfBirth: values.role === "client" ? values.dateOfBirth : undefined,
    });

    if (!result.ok) {
      setSubmitError(result.message ?? "Inscription impossible");
      return;
    }

    router.push("/auth/login");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <AuthHeader />

      <main className="flex flex-1 items-center justify-center px-4">
        <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8 space-y-6">
          <RegisterHeader error={submitError ?? error} />

          <RegisterTabs
            role={values.role}
            setRole={setRole}
            clearError={clearAllErrors}
          />

          <RegisterForm
            values={values}
            updateField={updateField}
            onSubmit={handleSubmit}
            loading={loading}
          />

          <p className="text-sm text-center text-gray-600">
            Déjà inscrit ?{" "}
            <Link
              href="/auth/login"
              className="text-[#660033] font-semibold hover:underline"
            >
              Se connecter
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
