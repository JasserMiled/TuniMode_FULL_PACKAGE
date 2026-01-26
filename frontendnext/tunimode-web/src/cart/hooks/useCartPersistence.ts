import { useEffect } from "react";
import { CartItem } from "@/src/models/CartItem";
import { writeLocalCart } from "@/src/cart/domain/storage";

type UseCartPersistenceParams = {
  isClient: boolean;
  items: CartItem[];
};

export const useCartPersistence = ({
  isClient,
  items,
}: UseCartPersistenceParams) => {
  useEffect(() => {
    if (isClient) {
      writeLocalCart(items);
    }
  }, [items, isClient]);
};
