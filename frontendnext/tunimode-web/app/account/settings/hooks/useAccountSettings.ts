"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { authClient } from "@/src/services/authClient";
import { listingsClient, type CityNode } from "@/src/services/listingsClient";
import { resolveImageUrl } from "@/src/services/normalizers";
import { useAuth } from "@/src/context/AuthContext";

const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

type TabKey = "general" | "security" | "sales";
type PasswordPromptAction = "security" | "password" | "delete" | null;

export function useAccountSettings() {
  const { user, refreshUser, logout } = useAuth();

  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [description, setDescription] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [cityId, setCityId] = useState<number | null>(null);
  const [cityOptions, setCityOptions] = useState<CityNode[]>([]);
  const [citiesLoading, setCitiesLoading] = useState(false);
  const [citiesError, setCitiesError] = useState<string | null>(null);

  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarError, setAvatarError] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const [tab, setTab] = useState<TabKey>("general");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [shippingPrice, setShippingPrice] = useState("");
  const [freeShippingThreshold, setFreeShippingThreshold] = useState("");
  const [deliveryAvailable, setDeliveryAvailable] = useState(false);
  const [pickupOnSite, setPickupOnSite] = useState(false);
  const [paymentInPerson, setPaymentInPerson] = useState(true);
  const [paymentOnline, setPaymentOnline] = useState(false);
  const [passwordPromptOpen, setPasswordPromptOpen] = useState(false);
  const [passwordPromptAction, setPasswordPromptAction] =
    useState<PasswordPromptAction>(null);
  const [passwordPromptValue, setPasswordPromptValue] = useState("");
  const [passwordPromptError, setPasswordPromptError] = useState<string | null>(
    null
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previousDeliveryAvailable = useRef(deliveryAvailable);

  useEffect(() => {
    setName(user?.name ?? "");
    setAddress(user?.address ?? "");
    setDescription(user?.description ?? "");
    setEmail(user?.email ?? "");
    setPhone(user?.phone ?? "");
    setCityId(user?.cityId ?? null);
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
    setDeliveryAvailable(Boolean(user?.deliveryAvailable));
    setPickupOnSite(Boolean(user?.pickupOnSite));
    setPaymentInPerson(user?.paymentInPerson ?? true);
    setPaymentOnline(user?.paymentOnline ?? false);
  }, [user]);

  useEffect(() => {
    if (previousDeliveryAvailable.current && !deliveryAvailable) {
      setShippingPrice("");
      setFreeShippingThreshold("");
    }
    previousDeliveryAvailable.current = deliveryAvailable;
  }, [deliveryAvailable]);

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

  useEffect(() => {
    if (!avatarFile) {
      setAvatarPreview(null);
      return;
    }

    const objectUrl = URL.createObjectURL(avatarFile);
    setAvatarPreview(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [avatarFile]);

  useEffect(() => {
    let isMounted = true;

    const loadCities = async () => {
      setCitiesLoading(true);
      setCitiesError(null);
      try {
        const cities = await listingsClient.fetchCities();
        if (!isMounted) return;
        setCityOptions(cities);
      } catch (err) {
        if (!isMounted) return;
        setCitiesError("Impossible de charger les villes.");
      } finally {
        if (isMounted) setCitiesLoading(false);
      }
    };

    void loadCities();

    return () => {
      isMounted = false;
    };
  }, []);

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

  const hasGeneralChanges =
    name !== (user?.name ?? "") ||
    address !== (user?.address ?? "") ||
    cityId !== (user?.cityId ?? null) ||
    description !== (user?.description ?? "") ||
    !!avatarFile;

  const hasValidPasswordChange =
    newPassword.length > 0 &&
    confirmNewPassword.length > 0 &&
    newPassword === confirmNewPassword;

  const hasSecurityChanges =
    email !== (user?.email ?? "") || phone !== (user?.phone ?? "");

  const resolvedShippingPrice =
    deliveryAvailable && shippingPrice !== "" ? Number(shippingPrice) : 0;
  const resolvedFreeShippingThreshold =
    deliveryAvailable && freeShippingThreshold !== ""
      ? Number(freeShippingThreshold)
      : null;
  const hasSalesChanges =
    resolvedShippingPrice !== (user?.shippingPrice ?? 0) ||
    resolvedFreeShippingThreshold !== (user?.freeShippingThreshold ?? null) ||
    deliveryAvailable !== (user?.deliveryAvailable ?? false) ||
    pickupOnSite !== (user?.pickupOnSite ?? false) ||
    paymentInPerson !== (user?.paymentInPerson ?? true) ||
    paymentOnline !== (user?.paymentOnline ?? false);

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
        cityId,
        description: user?.role === "seller" ? description : undefined,
        avatarUrl: avatarUrlToSend,
      });

      refreshUser(updated);
      setAvatarFile(null);
      setMessage("Informations générales mises à jour");
    } catch (exception) {
      setError((exception as Error).message);
    } finally {
      setIsSaving(false);
    }
  };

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
    } catch (exception) {
      setError((exception as Error).message);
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
    } catch (exception) {
      setError((exception as Error).message);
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
      if (!deliveryAvailable && !pickupOnSite) {
        setError("Sélectionnez une option de livraison ou de retrait.");
        return;
      }
      if (deliveryAvailable && shippingPrice.trim() === "") {
        setError("Renseignez le prix de livraison.");
        return;
      }
      if (deliveryAvailable && freeShippingThreshold.trim() === "") {
        setError("Renseignez le seuil de livraison gratuite.");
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
        deliveryAvailable,
        pickupOnSite,
        paymentInPerson,
        paymentOnline,
      });

      refreshUser(updated);
      setMessage("Paramètres de vente mis à jour");
    } catch (exception) {
      setError((exception as Error).message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!confirm("Voulez-vous vraiment supprimer votre compte ?")) return;

    try {
      await authClient.deleteAccount();
      logout();
    } catch (exception) {
      setError((exception as Error).message);
    }
  };

  const openPasswordPrompt = (action: Exclude<PasswordPromptAction, null>) => {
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

  return {
    user,
    tab,
    setTab,
    message,
    error,
    isSaving,
    name,
    address,
    cityId,
    cityOptions,
    citiesLoading,
    citiesError,
    description,
    email,
    phone,
    newPassword,
    confirmNewPassword,
    avatarFile,
    avatarError,
    avatarPreview,
    avatarUrl,
    fileInputRef,
    shippingPrice,
    freeShippingThreshold,
    deliveryAvailable,
    pickupOnSite,
    paymentInPerson,
    paymentOnline,
    hasGeneralChanges,
    hasSecurityChanges,
    hasSalesChanges,
    hasValidPasswordChange,
    passwordPromptOpen,
    passwordPromptValue,
    passwordPromptError,
    setName,
    setAddress,
    setCityId,
    setDescription,
    setEmail,
    setPhone,
    setNewPassword,
    setConfirmNewPassword,
    setAvatarError,
    setShippingPrice,
    setFreeShippingThreshold,
    setDeliveryAvailable,
    setPickupOnSite,
    setPaymentInPerson,
    setPaymentOnline,
    setPasswordPromptValue,
    handleAvatarSelect,
    handleUpdateGeneral,
    handleUpdateSales,
    openPasswordPrompt,
    closePasswordPrompt,
    confirmPasswordPrompt,
  };
}
