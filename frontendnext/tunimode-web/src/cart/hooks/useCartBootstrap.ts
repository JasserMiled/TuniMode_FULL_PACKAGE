import { useEffect, useRef } from "react";
import { CartItem } from "@/src/models/CartItem";
import { bootstrapCart } from "@/src/cart/sync/cartSync";

type UseCartBootstrapParams = {
  isClient: boolean;
  setItems: (items: CartItem[]) => void;
  setSyncing: (value: boolean) => void;
};

export const useCartBootstrap = ({
  isClient,
  setItems,
  setSyncing,
}: UseCartBootstrapParams) => {
  const hasBootstrappedRef = useRef(false);

  useEffect(() => {
    void bootstrapCart({
      isClient,
      setItems,
      setSyncing,
      hasBootstrappedRef,
    });
  }, [isClient, setItems, setSyncing]);

  return { hasBootstrappedRef };
};
