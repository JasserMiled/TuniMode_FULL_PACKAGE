"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/src/context/AuthContext";
import AuthHeader from "@/src/components/AuthHeader";

export default function LoginPage() {
  const { login, loading } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const ok = await login(email, password);
    if (!ok) {
      setError("Identifiants invalides");
      return;
    }

    router.push("/");
  };

  return (
    <>
      {/* ✅ AUTH HEADER */}
      <AuthHeader />

      {/* ✅ AUTH CARD */}
      <main className="min-h-screen flex items-center justify-center bg-background px-4">
        <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8 space-y-6">
          <h1 className="text-3xl font-semibold text-center">
            Connexion
          </h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="email"
              className="w-full border-b border-gray-300 focus:outline-none py-2"
              placeholder="E-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <input
              type="password"
              className="w-full border-b border-gray-300 focus:outline-none py-2"
              placeholder="Mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            {error && (
              <p className="text-sm text-red-600 text-center">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#660033] text-white py-3 rounded-lg font-semibold"
            >
              {loading ? "Connexion..." : "Se connecter"}
            </button>
          </form>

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
