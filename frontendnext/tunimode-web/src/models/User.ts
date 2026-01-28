export type UserRole =
  | "seller"
  | "client"
  | "admin"
  | "support"
  | "superadmin"
  | "finance"
  | "readonly";

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  sellerId?: number | null;
  clientId?: number | null;
  phone?: string | null;
  avatarUrl?: string | null;
  address?: string | null;
  city?: string | null;
  cityId?: number | null;
  businessName?: string | null;
  description?: string | null;
  dateOfBirth?: string | null;
  shippingPrice?: number | null;
  freeShippingThreshold?: number | null;
  deliveryAvailable?: boolean | null;
  pickupOnSite?: boolean | null;
  paymentInPerson?: boolean;
  paymentOnline?: boolean;
  rating?: number | null;
  reviewsCount?: number;
  isVerified?: boolean;
}
