export type ListingFormValues = {
  title: string;
  description: string;
  price: string;
  cityId: number | null;
  condition: string;
  deliveryAvailable: boolean;
  pickupOnSite: boolean;
  acceptOffers: boolean;
  categoryId: number | null;
  sizes: string[];
  colors: string[];
  images: ListingImageInput[];
  selectedVariantId: number | null;
};

export type ListingImageInput = {
  url: string;
  variant_id: number;
  sort_order: number;
};

export type ListingFormVariant = {
  id: number;
  size: string | null;
  color: string | null;
  isTemp: boolean;
};

export type ListingPayload = {
  title: string;
  description: string;
  price: number;
  cityId: number | null;
  condition: string;
  deliveryAvailable: boolean;
  pickupOnSite: boolean;
  acceptOffers: boolean;
  categoryId: number | null;
  sizes: string[];
  colors: string[];
  images: ListingImageInput[];
};

export const normalizePayload = (values: ListingFormValues): ListingPayload => {
  const parsedPrice = Number(values.price);

  return {
    title: values.title.trim(),
    description: values.description.trim(),
    price: Number.isNaN(parsedPrice) ? 0 : parsedPrice,
    cityId: values.cityId,
    condition: values.condition.trim(),
    deliveryAvailable: values.deliveryAvailable,
    pickupOnSite: values.pickupOnSite,
    acceptOffers: values.acceptOffers,
    categoryId: values.categoryId,
    sizes: values.sizes,
    colors: values.colors,
    images: values.images,
  };
};

export const validateListingPayload = (payload: ListingPayload): string | null => {
  if (!payload.categoryId) {
    return "Veuillez sélectionner une catégorie.";
  }

  if (payload.price <= 0) {
    return "Veuillez saisir un prix valide.";
  }

  if (!payload.deliveryAvailable && !payload.pickupOnSite) {
    return "Veuillez sélectionner une option de livraison ou de retrait.";
  }

  if (payload.images.length > 10) {
    return "Vous pouvez ajouter jusqu'à 10 images maximum.";
  }

  if (payload.images.some((image) => !Number.isFinite(image.variant_id))) {
    return "Veuillez associer chaque image à une variante.";
  }

  return null;
};
