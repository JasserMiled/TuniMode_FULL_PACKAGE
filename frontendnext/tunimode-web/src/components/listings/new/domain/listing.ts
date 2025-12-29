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
  imageUrls: string[];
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
  images: string[];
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
    images: values.imageUrls,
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

  return null;
};
