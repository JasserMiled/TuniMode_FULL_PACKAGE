export interface User {
  id: number;
  name: string;
  email: string;
  role: "seller" | "client";
  sellerId?: number | null;
  clientId?: number | null;
  phone?: string | null;
  avatarUrl?: string | null;
  address?: string | null;
  businessName?: string | null;
  description?: string | null;
  dateOfBirth?: string | null;
  rating?: number | null;
  reviewsCount?: number;
  isVerified?: boolean;
}
