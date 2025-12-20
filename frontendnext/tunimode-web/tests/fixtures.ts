import { Listing } from "@/src/models/Listing";
import { Order } from "@/src/models/Order";
import { User } from "@/src/models/User";

export const sellerUser: User = {
  id: 1,
  name: "Seller One",
  email: "seller@example.com",
  role: "seller",
  avatarUrl: null,
};

export const clientUser: User = {
  id: 2,
  name: "Client One",
  email: "client@example.com",
  role: "client",
  avatarUrl: null,
};

export const listingFixture: Listing = {
  id: 10,
  title: "Robe d'été",
  description: "Une jolie robe",
  price: 120,
  city: "Tunis",
  condition: "neuf",
  status: "active",
  images: [],
  sizes: ["M", "L"],
  colors: ["Bleu"],
  sellerId: sellerUser.id,
  deliveryAvailable: true,
  categoryId: 5,
  createdAt: "2024-01-01",
  updatedAt: "2024-01-02",
  user: sellerUser,
};

export const sellerOrder: Order = {
  id: 30,
  listingId: listingFixture.id,
  listingTitle: listingFixture.title,
  listingReferenceCode: "REF-30",
  clientName: "Alice",
  receptionMode: "livraison",
  status: "pending",
  quantity: 1,
  price: 120,
  createdAt: "2024-02-01",
};
