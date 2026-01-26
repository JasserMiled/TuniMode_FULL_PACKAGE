import type { User } from "@/src/models/User";

export const hasFulfillmentConfig = (user?: User | null): boolean => {
  if (!user) {
    return true;
  }

  if (user.role !== "seller") {
    return true;
  }

  return (
    user.deliveryAvailable !== null &&
    user.deliveryAvailable !== undefined &&
    user.pickupOnSite !== null &&
    user.pickupOnSite !== undefined &&
    (user.deliveryAvailable || user.pickupOnSite)
  );
};
