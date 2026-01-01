export type ListingFormValues = {
  title: string;
  description: string;
  price: string;
  deliveryPrice: string;
  cityId: number | null;
  condition: string;
  deliveryAvailable: boolean;
  pickupOnSite: boolean;
  acceptOffers: boolean;
  categoryId: number | null;
  sizes: string[];
  colors: number[];
  images: ListingColorImageInput[];
  selectedColor: number | null;
};

export type ListingImageInput = {
  url: string;
  variant_id: number;
  sort_order: number;
};

export type ListingColorImageInput = {
  url: string;
  color: number | null;
  sort_order: number;
};

export type ListingFormVariant = {
  id: number;
  size: string | null;
  color: number | null;
  isTemp: boolean;
};

export type ListingPayload = {
  title: string;
  description: string;
  price: number;
  deliveryPrice: number;
  cityId: number | null;
  condition: string;
  deliveryAvailable: boolean;
  pickupOnSite: boolean;
  acceptOffers: boolean;
  categoryId: number | null;
  sizes: string[];
  colors: number[];
  images: ListingImageInput[];
};

type ListingVariantSource = {
  id: number;
  size: string | null;
  color: number | null;
};

export const buildListingFormVariants = (
  existingVariants: ListingVariantSource[] | undefined,
  sizes: string[],
  colors: number[]
): ListingFormVariant[] => {
  const resolvedSizes = sizes.length ? sizes : [null];
  const resolvedColors = colors.length ? colors : [null];
  const existingMap = new Map(
    (existingVariants ?? []).map((variant) => [
      `${variant.size ?? ""}::${variant.color ?? ""}`,
      variant.id,
    ])
  );

  const built: ListingFormVariant[] = [];
  let tempIndex = 0;

  resolvedSizes.forEach((size) => {
    resolvedColors.forEach((color) => {
      const key = `${size ?? ""}::${color ?? ""}`;
      const existingId = existingMap.get(key);
      if (existingId) {
        built.push({ id: existingId, size, color, isTemp: false });
      } else {
        tempIndex += 1;
        built.push({ id: -tempIndex, size, color, isTemp: true });
      }
    });
  });

  return built;
};

const normalizeImagesByColor = (
  images: ListingColorImageInput[],
  variants: ListingFormVariant[]
): ListingImageInput[] => {
  const imagesByColor = new Map<string, ListingColorImageInput[]>();
  images.forEach((image) => {
    const colorKey = image.color === null ? "null" : String(image.color ?? "");
    const list = imagesByColor.get(colorKey) ?? [];
    list.push(image);
    imagesByColor.set(colorKey, list);
  });

  return variants.flatMap((variant) => {
    const colorKey = variant.color === null ? "null" : String(variant.color ?? "");
    const colorImages = (imagesByColor.get(colorKey) ?? []).sort(
      (a, b) => a.sort_order - b.sort_order
    );
    return colorImages.map((image) => ({
      url: image.url,
      variant_id: variant.id,
      sort_order: image.sort_order,
    }));
  });
};

export const normalizePayload = (
  values: ListingFormValues,
  variants: ListingFormVariant[]
): ListingPayload => {
  const parsedPrice = Number(values.price);
  const parsedDeliveryPrice = Number(values.deliveryPrice);

  return {
    title: values.title.trim(),
    description: values.description.trim(),
    price: Number.isNaN(parsedPrice) ? 0 : parsedPrice,
    deliveryPrice: Number.isNaN(parsedDeliveryPrice) ? 0 : parsedDeliveryPrice,
    cityId: values.cityId,
    condition: values.condition.trim(),
    deliveryAvailable: values.deliveryAvailable,
    pickupOnSite: values.pickupOnSite,
    acceptOffers: values.acceptOffers,
    categoryId: values.categoryId,
    sizes: values.sizes,
    colors: values.colors,
    images: normalizeImagesByColor(values.images, variants),
  };
};

export const validateListingForm = (values: ListingFormValues): string | null => {
  if (!values.categoryId) {
    return "Veuillez sélectionner une catégorie.";
  }

  const parsedPrice = Number(values.price);
  if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
    return "Veuillez saisir un prix valide.";
  }

  if (!values.deliveryAvailable && !values.pickupOnSite) {
    return "Veuillez sélectionner une option de livraison ou de retrait.";
  }

  if (values.deliveryAvailable) {
    const parsedDeliveryPrice = Number(values.deliveryPrice);
    if (Number.isNaN(parsedDeliveryPrice) || parsedDeliveryPrice < 0) {
      return "Veuillez saisir un prix de livraison valide.";
    }
  }

  if (values.images.length > 10) {
    return "Vous pouvez ajouter jusqu'à 10 images maximum.";
  }

  return null;
};
