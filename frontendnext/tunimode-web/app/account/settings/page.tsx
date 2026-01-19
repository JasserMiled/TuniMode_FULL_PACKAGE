"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Protected } from "@/src/components/app/Protected";
import { useAuth } from "@/src/context/AuthContext";
import AppHeader from "@/src/components/AppHeader";
import TabMenu from "@/src/components/TabMenu";
import { authClient } from "@/src/services/authClient";
import { resolveImageUrl } from "@/src/services/normalizers";
import PhoneInput from "react-phone-number-input";
import flags from "react-phone-number-input/flags";
const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function AccountSettingsPage() {
  const { user, refreshUser, logout } = useAuth();

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarError, setAvatarError] = useState(false);

  const [tab, setTab] = useState<"general" | "security" | "sales">("general");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [shippingPrice, setShippingPrice] = useState("");
  const [freeShippingThreshold, setFreeShippingThreshold] = useState("");
  const [paymentInPerson, setPaymentInPerson] = useState(true);
  const [paymentOnline, setPaymentOnline] = useState(false);
  const [passwordPromptOpen, setPasswordPromptOpen] = useState(false);
  const [passwordPromptAction, setPasswordPromptAction] = useState<
    "security" | "password" | "delete" | null
  >(null);
  const [passwordPromptValue, setPasswordPromptValue] = useState("");
  const [passwordPromptError, setPasswordPromptError] = useState<string | null>(
    null
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  /* ---------- INIT ---------- */
  useEffect(() => {
    setName(user?.name ?? "");
    setAddress(user?.address ?? "");
    setDescription(user?.description ?? "");
    setEmail(user?.email ?? "");
    setPhone(user?.phone ?? "");
    setShippingPrice(
      user?.shippingPrice !== null && user?.shippingPrice !== undefined
        ? String(user.shippingPrice)
        : ""
    );
    setFreeShippingThreshold(
      user?.freeShippingThreshold !== null &&
        user?.freeShippingThreshold !== undefined
        ? String(user.freeShippingThreshold)
        : ""
    );
    setPaymentInPerson(user?.paymentInPerson ?? true);
    setPaymentOnline(user?.paymentOnline ?? false);
  }, [user]);

  /* ---------- AVATAR URL ---------- */
  const avatarUrl = useMemo(
    () =>
      user?.avatarUrl
        ? resolveImageUrl(user.avatarUrl) ?? user.avatarUrl
        : null,
    [user?.avatarUrl]
  );

  useEffect(() => {
    setAvatarError(false);
  }, [avatarUrl]);

  /* ---------- IMAGE VALIDATION ---------- */
  const handleAvatarSelect = (file: File | null) => {
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Format invalide (JPG, PNG ou WEBP uniquement).");
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setError("L’image ne doit pas dépasser 2 MB.");
      return;
    }

    setError(null);
    setAvatarFile(file);
  };

  /* ---------- CHANGE DETECTION ---------- */
  const hasGeneralChanges =
    name !== (user?.name ?? "") ||
    address !== (user?.address ?? "") ||
    description !== (user?.description ?? "") ||
    !!avatarFile;
	
  const hasValidPasswordChange =
    newPassword.length > 0 &&
    confirmNewPassword.length > 0 &&
    newPassword === confirmNewPassword;

  const hasSecurityChanges =
    email !== (user?.email ?? "") || phone !== (user?.phone ?? "");

  const resolvedShippingPrice =
    shippingPrice === "" ? 0 : Number(shippingPrice);
  const resolvedFreeShippingThreshold =
    freeShippingThreshold === "" ? null : Number(freeShippingThreshold);
  const hasSalesChanges =
    resolvedShippingPrice !== (user?.shippingPrice ?? 0) ||
    resolvedFreeShippingThreshold !== (user?.freeShippingThreshold ?? null) ||
    paymentInPerson !== (user?.paymentInPerson ?? true) ||
    paymentOnline !== (user?.paymentOnline ?? false);


  /* ---------- SAVE GENERAL ---------- */
  const handleUpdateGeneral = async () => {
    if (!hasGeneralChanges || isSaving) return;

    try {
      setIsSaving(true);
      setError(null);
      setMessage(null);

      let avatarUrlToSend: string | undefined;

      if (avatarFile) {
        const url = await authClient.uploadProfileImage(avatarFile);
        avatarUrlToSend = resolveImageUrl(url) ?? url;
      }

      const updated = await authClient.updateProfile({
        name,
        address,
        description: user?.role === "seller" ? description : undefined,
        avatarUrl: avatarUrlToSend,
      });

      refreshUser(updated);
      setAvatarFile(null);
      setMessage("Informations générales mises à jour");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setIsSaving(false);
    }
  };

  /* ---------- SECURITY ---------- */
  const handleUpdateSecurity = async (enteredPassword: string) => {
    if (!hasSecurityChanges || isSaving) return;

    try {
      setIsSaving(true);
      setError(null);
      setMessage(null);

      const updated = await authClient.updateProfile({
        email,
        phone,
        currentPassword: enteredPassword,
      });

      refreshUser(updated);
      setMessage("Paramètres de sécurité mis à jour");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdatePassword = async (enteredPassword: string) => {
    if (isSaving) return;
    if (!hasValidPasswordChange) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }

    try {
      setIsSaving(true);
      setError(null);
      setMessage(null);

      const updated = await authClient.updateProfile({
        currentPassword: enteredPassword,
        newPassword,
      });

      refreshUser(updated);
      setMessage("Mot de passe mis à jour");

      setNewPassword("");
      setConfirmNewPassword("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateSales = async () => {
    if (!hasSalesChanges || isSaving) return;

    try {
      if (!paymentInPerson && !paymentOnline) {
        setError("Sélectionnez au moins un mode de paiement.");
        return;
      }
      setIsSaving(true);
      setError(null);
      setMessage(null);

      const updated = await authClient.updateProfile({
        shippingPrice: Math.max(0, resolvedShippingPrice),
        freeShippingThreshold:
          resolvedFreeShippingThreshold === null
            ? null
            : Math.max(0, resolvedFreeShippingThreshold),
        paymentInPerson,
        paymentOnline,
      });

      refreshUser(updated);
      setMessage("Paramètres de vente mis à jour");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setIsSaving(false);
    }
  };


  const handleDeleteAccount = async () => {
    if (!confirm("Voulez-vous vraiment supprimer votre compte ?")) return;

    try {
      await authClient.deleteAccount();
      logout();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const openPasswordPrompt = (
    action: "security" | "password" | "delete"
  ) => {
    setPasswordPromptAction(action);
    setPasswordPromptValue("");
    setPasswordPromptError(null);
    setPasswordPromptOpen(true);
  };

  const closePasswordPrompt = () => {
    setPasswordPromptOpen(false);
    setPasswordPromptAction(null);
    setPasswordPromptValue("");
    setPasswordPromptError(null);
  };

  const confirmPasswordPrompt = async () => {
    if (!passwordPromptAction) return;
    if (!passwordPromptValue.trim()) {
      setPasswordPromptError("Veuillez saisir votre mot de passe actuel.");
      return;
    }

    setPasswordPromptError(null);

    if (passwordPromptAction === "security") {
      await handleUpdateSecurity(passwordPromptValue);
    }

    if (passwordPromptAction === "password") {
      await handleUpdatePassword(passwordPromptValue);
    }

    if (passwordPromptAction === "delete") {
      await handleDeleteAccount();
    }

    closePasswordPrompt();
  };

  return (
    <Protected>
    <main className="bg-background text-foreground min-h-screen">

        <AppHeader />

        <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
          <h1 className="text-2xl font-semibold">Paramètres du compte</h1>

          {message && (
            <div className="p-3 bg-green-100 text-green-700 border rounded-lg">
              {message}
            </div>
          )}

          {error && (
            <div className="p-3 bg-red-100 text-red-700 border rounded-lg">
              {error}
            </div>
          )}

          <TabMenu
            activeKey={tab}
            onChange={(key) => setTab(key as "general" | "security" | "sales")}
            tabs={[
              { key: "general", label: "Informations générales" },
              { key: "security", label: "Sécurité" },
              {
                key: "sales",
                label: "Parametres de vente",
                hidden: user?.role !== "seller",
              },
            ]}
          />

          {/* ---------- GENERAL ---------- */}
          {tab === "general" && (
            <div className="space-y-6">
              {/* Avatar */}
              <div className=" p-1 flex items-center gap-4 trasparent">
                <div className="w-20 h-20 rounded-full overflow-hidden bg-neutral-200 flex items-center justify-center">
                  {avatarFile ? (
                    <img
                      src={URL.createObjectURL(avatarFile)}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  ) : avatarUrl && !avatarError ? (
                    <img
                      src={avatarUrl}
                      alt=""
                      className="w-full h-full object-cover"
                      onError={() => setAvatarError(true)}
                    />
                  ) : (
                    <span className="text-4xl text-neutral-500">👤</span>
                  )}
                </div>

                <div className="flex flex-col gap-2">

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleAvatarSelect(e.target.files?.[0] ?? null)
                    }
                  />

                  <button
                    type="button"
                    className="px-3 py-1 bg-gray-200 rounded-lg text-sm hover:bg-gray-300"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Modifier la photo
                  </button>
                </div>
              </div>

              <div>
                <label className="text-sm font-semibold">
                  Nom complet
                </label>
                <input
		  className="
  font-sans w-full rounded-md
  bg-[#FBF5F7]
  px-3 py-2 mt-1
  text-sm text-neutral-600
  border border-[#E6D3D8]
  focus:outline-none
  focus:ring-0
  focus:border-[#8B1E3F]
"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div>
                <label className="text-sm font-semibold">
                  Adresse
                </label>
                <input
		  className="
  font-sans w-full rounded-md
  bg-[#FBF5F7]
  px-3 py-2 mt-1
  text-sm text-neutral-600
  border border-[#E6D3D8]
  focus:outline-none
  focus:ring-0
  focus:border-[#8B1E3F]
"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>

              {user?.role === "seller" && (
                <div>
                  <label className="text-sm font-semibold">
                    Description
                  </label>
                  <textarea
		  className="
  font-sans w-full rounded-md
  bg-[#FBF5F7]
  px-3 py-2 mt-1
  text-sm text-neutral-600
  border border-[#E6D3D8]
  focus:outline-none
  focus:ring-0
  focus:border-[#8B1E3F]
"
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
              )}

<div className="flex justify-end">
<button
  className={`px-4 py-2 rounded-lg text-white transition-colors ${
    hasGeneralChanges && !isSaving
      ? "bg-[#660033] hover:bg-[#4D0026]"
      : "bg-[#660033]/40 cursor-not-allowed"
  }`}
  disabled={!hasGeneralChanges || isSaving}
  onClick={handleUpdateGeneral}
>
  {isSaving ? "Enregistrement…" : "Enregistrer"}
</button>
</div>

            </div>
          )}

          {/* ---------- SECURITY ---------- */}
          {tab === "security" && (
            <div className="space-y-6">
              <div>
                <label className="text-sm font-semibold">Email</label>
                <input
		  className="
  font-sans w-full rounded-md
  bg-[#FBF5F7]
  px-3 py-2 mt-1
  text-sm text-neutral-600
  border border-[#E6D3D8]
  focus:outline-none
  focus:ring-0
  focus:border-[#8B1E3F]
"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div>
                <label className="text-sm font-semibold">
                  Téléphone
                </label>
              <PhoneInput
  defaultCountry="TN"
  international
  flags={flags}
  placeholder="Numéro de téléphone"
  value={phone}
  onChange={(value) => setPhone(value || "")}

  className="
    font-sans w-full rounded-md
    bg-[#FBF5F7]
    px-3 py-2 mt-1
    text-sm
    border border-[#E6D3D8]
    focus:outline-none
    focus:ring-0
    focus:border-[#8B1E3F]
  "
  numberInputProps={{
    className:
      "bg-transparent focus:outline-none text-x text-neutral-600 placeholder:text-neutral-400",
  }}
  countrySelectProps={{
    className:
      "bg-transparent focus:outline-none text-sm text-neutral-600",
  }}
/>
              <div className="flex flex-wrap justify-end gap-3 mt-4">
                <button
                  className={`px-4 py-2 rounded-lg text-white transition-colors ${
                    hasSecurityChanges && !isSaving
                      ? "bg-[#660033] hover:bg-[#4D0026]"
                      : "bg-[#660033]/40 cursor-not-allowed"
                  }`}
                  disabled={!hasSecurityChanges || isSaving}
                  onClick={() => openPasswordPrompt("security")}
                >
                  {isSaving ? "Enregistrement…" : "Enregistrer"}
                </button>

              </div>
			   
			   
              </div>

              <div>
                <label className="text-sm font-semibold">
                  Nouveau mot de passe
                </label>
                <input
                  type="password"
                  name="new-password"
                  autoComplete="new-password"
		  className="
  font-sans w-full rounded-md
  bg-[#FBF5F7]
  px-3 py-2 mt-1
  text-sm text-neutral-600
  border border-[#E6D3D8]
  focus:outline-none
  focus:ring-0
  focus:border-[#8B1E3F]
"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
			  
			  <div>
  <label className="text-sm font-semibold">
    Confirmer le nouveau mot de passe
  </label>
  <input
    type="password"
    name="confirm-new-password"
    autoComplete="new-password"
		  className="
  font-sans w-full rounded-md
  bg-[#FBF5F7]
  px-3 py-2 mt-1
  text-sm text-neutral-600
  border border-[#E6D3D8]
  focus:outline-none
  focus:ring-0
  focus:border-[#8B1E3F]
"
    value={confirmNewPassword}
    onChange={(e) => setConfirmNewPassword(e.target.value)}
    disabled={isSaving}
  />
    {/* 🔴 MESSAGE D’ERREUR ICI */}
  {confirmNewPassword &&
    newPassword !== confirmNewPassword && (
      <p className="text-sm text-neutral-600 text-red-600 mt-1">
        Les mots de passe ne correspondent pas
      </p>
  )}
</div>

              <div className="flex flex-wrap justify-end gap-3">
                <button
                  className={`px-4 py-2 rounded-lg text-white transition-colors ${
                    hasValidPasswordChange && !isSaving
                      ? "bg-[#660033] hover:bg-[#4D0026]"
                      : "bg-[#660033]/40 cursor-not-allowed"
                  }`}
                  disabled={!hasValidPasswordChange || isSaving}
                  onClick={() => openPasswordPrompt("password")}
                >
                  Changer le mot de passe
                </button>
              </div>

<div className="p-4 rounded-xl bg-red-50 flex items-start justify-between">
  <button
    className="px-4 py-2 bg-red-600 text-white rounded-lg"
    onClick={() => openPasswordPrompt("delete")}
  >
    Supprimer mon compte
  </button>

  <div className="text-right">
    <h2 className="text-lg font-semibold text-red-700">
      Supprimer le compte
    </h2>
    <p className="text-sm text-red-700">
      Cette action est irréversible.
    </p>
  </div>
</div>



            </div>
          )}

          {tab === "sales" && user?.role === "seller" && (
            <div className="space-y-6">
              <div>
                <label className="text-sm font-semibold">
                  Prix de livraison
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
		  className="
  font-sans w-full rounded-md
  bg-[#FBF5F7]
  px-3 py-2 mt-1
  text-sm text-neutral-600
  border border-[#E6D3D8]
  focus:outline-none
  focus:ring-0
  focus:border-[#8B1E3F]
"
                  value={shippingPrice}
                  onChange={(e) => setShippingPrice(e.target.value)}
                />
              </div>

              <div>
                <label className="text-sm font-semibold">
                  Seuil de livraison gratuite
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
		  className="
  font-sans w-full rounded-md
  bg-[#FBF5F7]
  px-3 py-2 mt-1
  text-sm text-neutral-600
  border border-[#E6D3D8]
  focus:outline-none
  focus:ring-0
  focus:border-[#8B1E3F]
"
                  value={freeShippingThreshold}
                  onChange={(e) => setFreeShippingThreshold(e.target.value)}
                />
              </div>

              <div>
                <p className="text-sm font-semibold mb-2">
                  Modes de paiement disponibles
                </p>
                <div className="space-y-2 text-sm text-neutral-700">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-[#660033]"
                      checked={paymentInPerson}
                      onChange={(e) =>
                        setPaymentInPerson(e.target.checked)
                      }
                    />
                    Paiement en main propre
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-[#660033]"
                      checked={paymentOnline}
                      onChange={(e) =>
                        setPaymentOnline(e.target.checked)
                      }
                    />
                    Paiement en ligne
                  </label>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  className={`px-4 py-2 rounded-lg text-white transition-colors ${
                    hasSalesChanges && !isSaving
                      ? "bg-[#660033] hover:bg-[#4D0026]"
                      : "bg-[#660033]/40 cursor-not-allowed"
                  }`}
                  disabled={!hasSalesChanges || isSaving}
                  onClick={handleUpdateSales}
                >
                  {isSaving ? "Enregistrement…" : "Enregistrer"}
                </button>
              </div>
            </div>
          )}

          {passwordPromptOpen && (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
              role="dialog"
              aria-modal="true"
            >
              <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-semibold text-neutral-900">
                      Confirmer le mot de passe
                    </h2>
                    <p className="text-sm text-neutral-600">
                      Saisissez votre mot de passe actuel pour continuer.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="text-neutral-500 hover:text-neutral-700"
                    onClick={closePasswordPrompt}
                    aria-label="Fermer"
                  >
                    ✕
                  </button>
                </div>

                <div className="mt-4 space-y-2">
                  <label className="text-sm font-semibold text-neutral-700">
                    Mot de passe actuel
                  </label>
                  <input
                    type="password"
                    className="
                      font-sans w-full rounded-md
                      bg-[#FBF5F7]
                      px-3 py-2
                      text-sm text-neutral-600
                      border border-[#E6D3D8]
                      focus:outline-none
                      focus:ring-0
                      focus:border-[#8B1E3F]
                    "
                    value={passwordPromptValue}
                    onChange={(e) => setPasswordPromptValue(e.target.value)}
                  />
                  {passwordPromptError && (
                    <p className="text-sm text-red-600">
                      {passwordPromptError}
                    </p>
                  )}
                </div>

                <div className="mt-6 flex justify-end gap-3">
                  <button
                    type="button"
                    className="rounded-lg border border-neutral-200 px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50"
                    onClick={closePasswordPrompt}
                  >
                    Annuler
                  </button>
                  <button
                    type="button"
                    className="rounded-lg bg-[#660033] px-4 py-2 text-sm text-white hover:bg-[#4D0026]"
                    onClick={confirmPasswordPrompt}
                  >
                    Confirmer
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </Protected>
  );
}
