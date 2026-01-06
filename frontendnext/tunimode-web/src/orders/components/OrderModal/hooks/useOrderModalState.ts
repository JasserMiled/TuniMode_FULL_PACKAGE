import { useMemo, useRef, useState } from "react";
import { normalizeQuantity } from "@/src/orders/components/OrderModal/domain/orderRules";

type OrderModalStateParams = {
  initialQuantity?: number;
  initialSize?: string | null;
  initialColor?: string | null;
  initialDeliveryMode?: "retrait" | "livraison" | "";
  initialDeliveryAddress?: string;
  initialDeliveryPhone?: string;
  initialUseProfileContact?: boolean;
  profileAddress?: string;
  profilePhone?: string;
};

export const useOrderModalState = (params: OrderModalStateParams = {}) => {
  const {
    initialQuantity = 1,
    initialSize = null,
    initialColor = null,
    initialDeliveryMode = "retrait",
    initialDeliveryAddress = "",
    initialDeliveryPhone = "",
    initialUseProfileContact = false,
    profileAddress = "",
    profilePhone = "",
  } = params;

  const defaults = useRef({
    initialQuantity,
    initialSize,
    initialColor,
    initialDeliveryMode,
    initialDeliveryAddress,
    initialDeliveryPhone,
    initialUseProfileContact,
    profileAddress,
    profilePhone,
  });

  const [orderQuantity, setOrderQuantityState] = useState(
    defaults.current.initialQuantity
  );
  const [selectedSize, setSelectedSize] = useState(
    defaults.current.initialSize
  );
  const [selectedColor, setSelectedColor] = useState(
    defaults.current.initialColor
  );
  const [deliveryMode, setDeliveryMode] = useState(
    defaults.current.initialDeliveryMode
  );
  const [deliveryAddress, setDeliveryAddress] = useState(
    defaults.current.initialDeliveryAddress
  );
  const [deliveryPhone, setDeliveryPhone] = useState(
    defaults.current.initialDeliveryPhone
  );
  const [useProfileContact, setUseProfileContact] = useState(
    defaults.current.initialUseProfileContact
  );

  const setOrderQuantity = (value: number) => {
    setOrderQuantityState(normalizeQuantity(value));
  };

  const toggleProfileContact = (checked: boolean) => {
    setUseProfileContact(checked);
    if (checked) {
      setDeliveryAddress(defaults.current.profileAddress);
      setDeliveryPhone(defaults.current.profilePhone);
    }
  };

  const reset = () => {
    setOrderQuantityState(defaults.current.initialQuantity);
    setSelectedSize(defaults.current.initialSize);
    setSelectedColor(defaults.current.initialColor);
    setDeliveryMode(defaults.current.initialDeliveryMode);
    setDeliveryAddress(defaults.current.initialDeliveryAddress);
    setDeliveryPhone(defaults.current.initialDeliveryPhone);
    setUseProfileContact(defaults.current.initialUseProfileContact);
  };

  return useMemo(
    () => ({
      orderQuantity,
      setOrderQuantity,
      selectedSize,
      setSelectedSize,
      selectedColor,
      setSelectedColor,
      deliveryMode,
      setDeliveryMode,
      deliveryAddress,
      setDeliveryAddress,
      deliveryPhone,
      setDeliveryPhone,
      useProfileContact,
      toggleProfileContact,
      reset,
    }),
    [
      orderQuantity,
      selectedSize,
      selectedColor,
      deliveryMode,
      deliveryAddress,
      deliveryPhone,
      useProfileContact,
    ]
  );
};
