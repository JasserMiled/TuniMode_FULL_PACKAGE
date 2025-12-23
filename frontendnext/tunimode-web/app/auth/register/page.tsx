"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/src/context/AuthContext";
import TabMenu from "@/src/components/TabMenu";
import AuthHeader from "@/src/components/AuthHeader";

type Role = "client" | "seller";

export default function RegisterPage() {
  const router = useRouter();
  const { register, loading } = useAuth();

  const [role, setRole] = useState<Role>("client");
  const [profileName, setProfileName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (role === "seller" && !businessName.trim()) {
      setError("Le nom de la boutique est obligatoire");
      return;
    }

    if (role === "client" && !profileName.trim()) {
      setError("Le nom de profil est obligatoire");
      return;
    }

    if (!fullName.trim()) {
      setError("Le nom complet est obligatoire");
      return;
    }

    if (!email.trim()) {
      setError("L'email est obligatoire");
      return;
    }

    if (!phone.trim()) {
      setError("Le téléphone est obligatoire");
      return;
    }

    if (!password || password !== confirmPassword) {
      setError("Les mots de passe doivent être identiques");
      return;
    }

    if (role === "client" && !dateOfBirth) {
      setError("La date de naissance est obligatoire");
      return;
    }

    const result = await register({
      role,
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      password,
      confirmPassword,
      profileName: role === "client" ? profileName.trim() : undefined,
      businessName: role === "seller" ? businessName.trim() : undefined,
      dateOfBirth: role === "client" ? dateOfBirth : undefined,
    });

    if (!result.ok) {
      setError(result.message ?? "Inscription impossible");
      return;
    }

    router.push("/auth/login");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* AUTH HEADER */}
      <AuthHeader />

      {/* AUTH CARD */}
      <main className="flex flex-1 items-center justify-center px-4">
        <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8 space-y-6">
          <h1 className="text-3xl font-semibold text-center">
            Créer un compte
          </h1>

          <TabMenu<Role>
            activeKey={role}
            onChange={(r) => {
              setRole(r);
              setError(null);
            }}
            tabs={[
              { key: "client", label: "Client" },
              { key: "seller", label: "Vendeur" },
            ]}
          />

          <form onSubmit={handleSubmit} className="space-y-4">
            {role === "seller" && (
              <input
                className="w-full border-b border-gray-300 focus:outline-none py-2"
                placeholder="Nom de la boutique"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
              />
            )}

            {role === "client" && (
              <input
                className="w-full border-b border-gray-300 focus:outline-none py-2"
                placeholder="Nom de profil"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
              />
            )}

            <input
              className="w-full border-b border-gray-300 focus:outline-none py-2"
              placeholder="Nom complet"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />

            <input
              type="email"
              className="w-full border-b border-gray-300 focus:outline-none py-2"
              placeholder="E-mail"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <input
              type="tel"
              className="w-full border-b border-gray-300 focus:outline-none py-2"
              placeholder="Téléphone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />

            {role === "client" && (
              <input
                type="date"
                className="w-full border-b border-gray-300 focus:outline-none py-2"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
              />
            )}

            <input
              type="password"
              className="w-full border-b border-gray-300 focus:outline-none py-2"
              placeholder="Mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <input
              type="password"
              className="w-full border-b border-gray-300 focus:outline-none py-2"
              placeholder="Confirmer le mot de passe"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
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
              {loading ? "Création..." : "Créer un compte"}
            </button>
          </form>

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
