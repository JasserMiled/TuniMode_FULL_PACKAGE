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
  sellerId: sellerUser.id,
  userId: sellerUser.id,
  title: "Robe d'été",
  description: "Une jolie robe",

  price: 120,

  imageUrl: null,
  imageUrls: [],

  sizes: ["M", "L"],
  colors: [{ id: 1, name: "Bleu", hex_code: "#0000ff" }],

  city: "Tunis",
  condition: "neuf",
  status: "active",

  deliveryAvailable: true,
  pickupOnSite: true,
  acceptOffers: true,

  categoryId: 5,
  categoryName: null,

  gender: null,

  sellerName: sellerUser.name,
  sellerRating: null,
  sellerReviewsCount: null,

  referenceCode: null,

  createdAt: "2024-01-01",
  isDeleted: false,

  variants: [],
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
  totalAmount: 120,
  createdAt: "2024-02-01",
};
