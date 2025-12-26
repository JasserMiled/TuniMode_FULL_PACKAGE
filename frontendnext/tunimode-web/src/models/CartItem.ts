export type CartItem = {
  id: number;
  userId: number;
  productId: number;
  sellerId: number;
  quantity: number;
  price: number;
  createdAt: string;
  updatedAt: string;
  product: {
    id: number;
    title: string;
    referenceCode: string | null;
    price: number;
    status: string;
    imageUrl: string | null;
    acceptOffers?: boolean;
  };
};