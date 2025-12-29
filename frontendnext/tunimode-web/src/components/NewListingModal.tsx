"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CategoryTreePicker from "@/src/components/CategoryTreePicker";
import ImageUploader from "@/src/components/ImageUploader";
import ColorMultiSelect from "@/src/components/ColorMultiSelect";
import { useAuth } from "@/src/context/AuthContext";
import { uploadImage } from "@/src/services/uploadService";
import { Listing } from "@/src/models/Listing";
import { listingsClient, type CityOption, type ColorOption } from "@/src/services/listingsClient";

type NewListingModalProps = {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  listing?: Listing | null;
};

export default function NewListingModal({
  open,
  onClose,
  onSuccess,
  listing,
}: NewListingModalProps) {
  const router = useRouter();
  const { user } = useAuth();

  const isSeller = useMemo(() => Boolean(user && user.role === "seller"), [user]);
  const isEditMode = Boolean(listing);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [cityId, setCityId] = useState<number | null>(null);
  const [condition, setCondition] = useState("neuf");
  const [deliveryAvailable, setDeliveryAvailable] = useState(false);
  const [pickupOnSite, setPickupOnSite] = useState(true);
  const [acceptOffers, setAcceptOffers] = useState(true);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [sizes, setSizes] = useState<string[]>([]);
  const [colors, setColors] = useState<string[]>([]);
  const [colorOptions, setColorOptions] = useState<ColorOption[]>([]);
  const [cityOptions, setCityOptions] = useState<CityOption[]>([]);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [sizeOptions, setSizeOptions] = useState<string[]>([]);
  const [sizesLoading, setSizesLoading] = useState(false);
  const [sizesError, setSizesError] = useState<string | null>(null);

  const [colorsLoading, setColorsLoading] = useState(false);
  const [colorsError, setColorsError] = useState<string | null>(null);
  const [citiesLoading, setCitiesLoading] = useState(false);
  const [citiesError, setCitiesError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;

    if (listing) {
      setTitle(listing.title ?? "");
      setDescription(listing.description ?? "");
      setPrice(listing.price ? String(listing.price) : "");
      setCondition(listing.condition ?? "neuf");
      setDeliveryAvailable(Boolean(listing.deliveryAvailable));
      setPickupOnSite(Boolean(listing.pickupOnSite ?? true));
      setAcceptOffers(Boolean(listing.acceptOffers ?? true));
      setCategoryId(listing.categoryId ?? null);
      setSizes(listing.sizes ?? []);
      setColors(listing.colors ?? []);
      setImageUrls(listing.imageUrls ?? []);
      setError(null);
      setSuccess(null);
    } else {
      resetForm();
    }
  }, [listing, open]);

  useEffect(() => {
    if (!open) return;
    if (cityOptions.length > 0) return;

    setCitiesLoading(true);
    setCitiesError(null);

    listingsClient.fetchCities()
      .then((data) => {
        setCityOptions(data);
      })
      .catch(() => setCitiesError("Impossible de charger les villes."))
      .finally(() => setCitiesLoading(false));
  }, [open, cityOptions.length]);

  useEffect(() => {
    if (!open) return;
    if (!listing?.city) {
      setCityId(null);
      return;
    }
    if (cityOptions.length === 0) return;

    const matched = cityOptions.find(
      (option) => option.name.toLowerCase() === listing.city?.toLowerCase()
    );
    setCityId(matched?.id ?? null);
  }, [listing, open, cityOptions]);

  useEffect(() => {
    if (!open) return;
    if (colorOptions.length > 0) return;

    setColorsLoading(true);
    setColorsError(null);

    listingsClient.fetchColors()
      .then((data) => {
        setColorOptions(data);
        setColors((prev) => prev.filter((color) => data.some((c) => c.name === color)));
      })
      .catch(() => setColorsError("Impossible de charger les couleurs."))
      .finally(() => setColorsLoading(false));
  }, [open, colorOptions.length]);

  useEffect(() => {
    if (!categoryId) {
      setSizeOptions([]);
      setSizes([]);
      return;
    }

    setSizesLoading(true);
    setSizesError(null);

    listingsClient.fetchSizesForCategory(categoryId)
      .then((list) => {
        setSizeOptions(list);
        setSizes((prev) => prev.filter((size) => list.includes(size)));
      })
      .catch(() => setSizesError("Impossible de charger les tailles."))
      .finally(() => setSizesLoading(false));
  }, [categoryId]);



  const toggleSize = (size: string) => {
    setSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };


  const resetForm = () => {
    setTitle("");
    setDescription("");
    setPrice("");
    setCityId(null);
    setCondition("neuf");
    setDeliveryAvailable(false);
    setPickupOnSite(true);
    setAcceptOffers(true);
    setCategoryId(null);
    setSizes([]);
    setColors([]);
    setColorOptions([]);
    setImageUrls([]);
    setUploading(false);
    setUploadError(null);
    setSizeOptions([]);
    setSizesLoading(false);
    setSizesError(null);
    setColorsLoading(false);
    setColorsError(null);
    setCitiesLoading(false);
    setCitiesError(null);
    setSubmitting(false);
    setError(null);
    setSuccess(null);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!user || !isSeller) return;

    setSubmitting(true);
    setError(null);
    setSuccess(null);
	

  if (!categoryId) {
    setError("Veuillez sélectionner une catégorie.");
    setSubmitting(false);
    return;
  }

    if (!deliveryAvailable && !pickupOnSite) {
      setError("Veuillez sélectionner une option de livraison ou de retrait.");
      setSubmitting(false);
      return;
    }

    const parsedPrice = Number(price);
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      setError("Veuillez saisir un prix valide.");
      setSubmitting(false);
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      price: parsedPrice,
      sizes,
      colors,
      condition: condition.trim(),
      categoryId: categoryId ?? undefined,
      cityId,
      images: imageUrls,
      deliveryAvailable,
      pickupOnSite,
      acceptOffers,
    };

    const ok = isEditMode && listing
      ? await listingsClient.updateListing({
          id: listing.id,
          ...payload,
          ...(listing.isDeleted ? { status: "active" as const } : {}),
        })
      : await listingsClient.createListing(payload);

    if (!ok) {
      setError(
        isEditMode
          ? "La mise à jour de l'annonce a échoué."
          : "La création de l'annonce a échoué."
      );
      setSubmitting(false);
      return;
    }

    setSuccess(
      isEditMode ? "Annonce mise à jour avec succès." : "Annonce créée avec succès."
    );
    setSubmitting(false);
    if (onSuccess) {
      onSuccess();
    } else if (!isEditMode) {
      router.push("/dashboard/listings");
    }
    resetForm();
  };

  const handleImageUpload = async (file: File) => {
    if (imageUrls.length >= 10) {
      setUploadError("Vous pouvez ajouter jusqu'à 10 images maximum.");
      return;
    }

    setUploading(true);
    setUploadError(null);
    try {
      const url = await uploadImage(file, "listing");
      setImageUrls((prev) => {
        if (prev.length >= 10) {
          setUploadError("Vous pouvez ajouter jusqu'à 10 images maximum.");
          return prev;
        }

        const updated = [...prev, url];
        if (updated.length >= 10) {
          setUploadError("Limite de 10 images atteinte.");
        }
        return updated;
      });
    } catch (e) {
      const message =
        e instanceof Error
          ? e.message
          : "Impossible de téléverser l'image.";
      setUploadError(message);
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = (url: string) => {
    setImageUrls((prev) => prev.filter((img) => img !== url));
  };

  if (!open) return null;

  const renderFormContent = () => (
    <div className="bg-white rounded-xl shadow-sm border border-neutral-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold">
            {isEditMode ? "Mettre à jour l'annonce" : "Ajouter une annonce"}
          </h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-neutral-700">Titre</label>
            <input
              className="w-full border border-neutral-200 rounded-lg px-3 py-2"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Titre de votre annonce"
              required
            />
          </div>

          <div className="space-y-2">

			<div className="space-y-2">
  <label className="text-sm font-medium text-neutral-700">
    Prix (TND)
  </label>

  <input
    type="number"
    min={0}
    step="0.01"
    required
    value={price}
    onChange={(e) => setPrice(e.target.value)}
    inputMode="decimal"
    className="
      w-full border border-neutral-200 rounded-lg px-3 py-2
      [appearance:textfield]
      [&::-webkit-outer-spin-button]:appearance-none
      [&::-webkit-inner-spin-button]:appearance-none
    "
  />
</div>
          </div>



<div className="space-y-2">
  <label className="text-sm font-medium text-neutral-700">Condition</label>
  <select
    className="w-full border border-neutral-200 rounded-lg px-3 py-2 bg-white"
    value={condition}
    onChange={(e) => setCondition(e.target.value)}
  >
    <option value="neuf">Neuf</option>
    <option value="comme neuf">Comme neuf</option>
    <option value="bon etat">Bon état</option>
    <option value="usage">Usagé</option>
  </select>
</div>

<div className="space-y-2">
  <label className="text-sm font-medium text-neutral-700">Ville</label>
  <select
    className="w-full border border-neutral-200 rounded-lg px-3 py-2 bg-white"
    value={cityId ?? ""}
    onChange={(e) => {
      const value = e.target.value;
      setCityId(value ? Number(value) : null);
    }}
    disabled={citiesLoading}
  >
    <option value="">Sélectionner une ville</option>
    {cityOptions.map((option) => (
      <option key={option.id} value={option.id}>
        {option.name}
      </option>
    ))}
  </select>
  {citiesLoading && (
    <p className="text-xs text-neutral-500">Chargement des villes...</p>
  )}
  {citiesError && <p className="text-xs text-red-600">{citiesError}</p>}
</div>


        </div>
 <div className="space-y-2">
  <label className="text-sm font-medium text-neutral-700">
    Catégorie
  </label>

<CategoryTreePicker
  value={categoryId}
  onChange={setCategoryId}
  placeholder="Choisir une catégorie"
/>

  {!categoryId && (
    <p className="text-xs text-neutral-500">
      Veuillez sélectionner une catégorie
    </p>
  )}
          </div>
<div className="grid grid-cols-1 md:grid-cols-2 gap-4">

  {/* TAILLES */}
  <div className="space-y-2">
    <label className="text-sm font-medium text-neutral-700">Tailles</label>

    {sizesLoading && (
      <p className="text-xs text-neutral-500">Chargement des tailles...</p>
    )}

    {sizesError && (
      <p className="text-xs text-red-600">{sizesError}</p>
    )}

    {sizeOptions.length > 0 ? (
      <div className="flex flex-wrap gap-2">
        {sizeOptions.map((size) => (
          <button
            key={size}
            type="button"
            onClick={() => toggleSize(size)}
            className={`px-3 py-1 rounded-full border text-sm ${
              sizes.includes(size)
                ? "bg-blue-600 text-white border-blue-600"
                : "border-neutral-200"
            }`}
          >
            {size}
          </button>
        ))}
      </div>
    ) : (
      <p className="text-xs text-neutral-500">
        Sélectionnez une catégorie pour voir les tailles disponibles.
      </p>
    )}
  </div>

  {/* COULEURS */}
  <div className="space-y-2">
    <label className="text-sm font-medium text-neutral-700">Couleurs</label>

    {colorsLoading ? (
      <p className="text-xs text-neutral-500">Chargement des couleurs...</p>
    ) : colorsError ? (
      <p className="text-xs text-red-600">{colorsError}</p>
    ) : (
      <ColorMultiSelect
        options={colorOptions}
        value={colors}
        onChange={setColors}
        placeholder="Toutes"
        disabled={colorOptions.length === 0}
      />
    )}
  </div>

</div>
		  
		  
        <div className="space-y-2">
          <label className="text-sm font-medium text-neutral-700">Description</label>
          <textarea
            className="w-full border border-neutral-200 rounded-lg px-3 py-2 min-h-[120px]"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Décrivez votre produit"
            required
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
         

          <div className="space-y-2">
            <label className="text-sm font-medium text-neutral-700">Livraison</label>
            <div className="flex items-center gap-2">
              <input
                id="delivery"
                type="checkbox"
                checked={deliveryAvailable}
                onChange={(e) => setDeliveryAvailable(e.target.checked)}
              />
              <label htmlFor="delivery" className="text-sm text-neutral-700">
                Livraison disponible
              </label>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-neutral-700">Retrait</label>
            <div className="flex items-center gap-2">
              <input
                id="pickup-on-site"
                type="checkbox"
                checked={pickupOnSite}
                onChange={(e) => setPickupOnSite(e.target.checked)}
              />
              <label htmlFor="pickup-on-site" className="text-sm text-neutral-700">
                Retrait disponible
              </label>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-neutral-700">Offres</label>
            <div className="flex items-center gap-2">
              <input
                id="accept-offers"
                type="checkbox"
                checked={acceptOffers}
                onChange={(e) => setAcceptOffers(e.target.checked)}
              />
              <label htmlFor="accept-offers" className="text-sm text-neutral-700">
                Accepte les offres
              </label>
            </div>
          </div>
        </div>

<div className="flex justify-center">
  <div className="w-full max-w-md space-y-2">
    <label className="text-sm font-medium text-neutral-700 block text-center">
      Images
    </label>

    <ImageUploader onUpload={handleImageUpload} loading={uploading} />

    <p className="text-xs text-neutral-500 text-center">
      Jusqu&apos;à 10 images. Utilisez le même téléversement que pour la photo de profil.
    </p>

    {uploadError && (
      <p className="text-xs text-red-600 text-center">{uploadError}</p>
    )}

    {imageUrls.length > 0 && (
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {imageUrls.map((url) => (
          <div
            key={url}
            className="relative border rounded-lg overflow-hidden bg-neutral-100"
          >
            <img
              src={url}
              alt="Aperçu de l'annonce"
              className="w-full h-32 object-cover"
            />
            <button
              type="button"
              onClick={() => handleRemoveImage(url)}
              className="absolute top-2 right-2 bg-black/60 text-white text-xs px-2 py-1 rounded"
            >
              Retirer
            </button>
          </div>
        ))}
      </div>
    )}
  </div>
</div>



        {error && <p className="text-red-600 text-sm">{error}</p>}
        {success && <p className="text-green-600 text-sm">{success}</p>}

<div className="flex justify-center items-center gap-4">
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2 bg-[#660033] text-white rounded-md font-semibold disabled:opacity-60"
          >
            {submitting
              ? isEditMode
                ? "Mise à jour..."
                : "Publication..."
              : isEditMode
                ? "Mettre à jour l'annonce"
                : "Publier l'annonce"}
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              resetForm();
            }}
            className="px-5 py-2 border border-[#660033] text-[#660033] rounded-md"
          >
            Annuler
          </button>
        </div>
      </form>
    </div>
  );

  return (
<div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 py-6 overflow-y-auto">
      <div className="relative w-full max-w-2xl min-h-[80vh]">
        <div className="absolute -top-2 right-0">
          <button
            type="button"
            onClick={() => {
              onClose();
              resetForm();
            }}
            className="rounded-full bg-white shadow p-2 hover:bg-neutral-100"
            aria-label="Fermer la fenêtre"
          >
            ✕
          </button>
        </div>
        <div className="bg-white rounded-xl shadow-2xl border border-neutral-200 overflow-hidden">
          <div className="max-h-[95vh] overflow-y-auto p-2">
            {!user && (
              <div className="space-y-3">
                <h1 className="text-2xl font-semibold">Espace réservé</h1>
                <p>Connectez-vous avec un compte vendeur pour créer une annonce.</p>
                <div className="flex gap-3">
                  <Link
                    href="/auth/login"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg"
                  >
                    Connexion
                  </Link>
                  <Link
                    href="/auth/register"
                    className="px-4 py-2 border border-neutral-300 rounded-lg"
                  >
                    Créer un compte
                  </Link>
                </div>
              </div>
            )}

            {user && !isSeller && (
              <div className="space-y-3">
                <h1 className="text-2xl font-semibold">Accès réservé</h1>
                <p>Seuls les vendeurs peuvent publier une annonce.</p>
                <Link href="/" className="text-blue-600 underline">
                  Retour à l&apos;accueil
                </Link>
              </div>
            )}

            {user && isSeller && renderFormContent()}
          </div>
        </div>
      </div>
    </div>
  );
}
