"use client";

import AppHeader from "@/src/components/AppHeader";
import { useAuth } from "@/src/context/AuthContext";
import { useCart } from "@/src/context/CartContext";
import CartGlobalTotals from "@/src/cart-summary/components/CartGlobalTotals";
import CartSummaryActions from "@/src/cart-summary/components/CartSummaryActions";
import CartSummaryHeader from "@/src/cart-summary/components/CartSummaryHeader";
import SellerDeliveryInfo from "@/src/cart-summary/components/SellerDeliveryInfo";
import SellerItemsList from "@/src/cart-summary/components/SellerItemsList";
import SellerPaymentSelector from "@/src/cart-summary/components/SellerPaymentSelector";
import SellerSummaryCard from "@/src/cart-summary/components/SellerSummaryCard";
import SellerTotals from "@/src/cart-summary/components/SellerTotals";
import { useCartCheckout } from "@/src/cart-summary/hooks/useCartCheckout";
import { useCartSummaryData } from "@/src/cart-summary/hooks/useCartSummaryData";
import { useCartSummaryStorage } from "@/src/cart-summary/hooks/useCartSummaryStorage";
import type { PaymentMode } from "@/src/cart-summary/domain/types";

export default function CartSummaryPage() {
  const { user } = useAuth();
  const { items, loading, checkoutClassic } = useCart();
  const { summary, paymentModes, updatePaymentModes } =
    useCartSummaryStorage();

  const {
    sellerTotals,
    resolvedPaymentModes,
    hasDeliveryErrors,
    hasPaymentErrors,
  } = useCartSummaryData({ items, summary, paymentModes });

  const { handleConfirmCheckout } = useCartCheckout({
    summary,
    resolvedPaymentModes,
    checkoutClassic,
  });

  const isClient = user?.role?.toLowerCase() === "client";

  /* ============================
     GARDES
  ============================ */
  if (!user || !isClient || !summary) {
    return null;
  }

  const handlePaymentSelect = (sellerId: number, mode: PaymentMode) => {
    const next: Record<number, PaymentMode> = {
      ...resolvedPaymentModes,
      [sellerId]: mode,
    };
    updatePaymentModes(next);
  };

  /* ============================
     RENDER
  ============================ */
  return (
    <main className="bg-background text-foreground min-h-screen">
      <AppHeader />

      <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
        <CartSummaryHeader />

        {/* ============================
           VENDEURS
        ============================ */}
        {sellerTotals.sellers.map((seller) => (
          <SellerSummaryCard
            key={seller.sellerId}
            sellerName={seller.sellerName}
          >
            <SellerItemsList items={seller.items} />

            <SellerDeliveryInfo
              mode={seller.mode}
              address={seller.address}
              phone={seller.phone}
            />

            <SellerPaymentSelector
              sellerId={seller.sellerId}
              paymentInPerson={seller.paymentInPerson}
              paymentOnline={seller.paymentOnline}
              resolvedPaymentMode={
                resolvedPaymentModes[seller.sellerId]
              }
              onSelect={(mode) =>
                handlePaymentSelect(seller.sellerId, mode)
              }
            />

            <SellerTotals
              subtotal={seller.subtotal}
              shipping={seller.shipping}
              total={seller.total}
            />
          </SellerSummaryCard>
        ))}

        {/* ============================
           TOTAL GLOBAL
        ============================ */}
        <CartGlobalTotals
          globalShipping={sellerTotals.globalShipping}
          globalTotal={sellerTotals.globalTotal}
        />

        {/* ACTIONS */}
        <CartSummaryActions
          onConfirm={handleConfirmCheckout}
          loading={loading}
          hasDeliveryErrors={hasDeliveryErrors}
          hasPaymentErrors={hasPaymentErrors}
        />
      </div>
    </main>
  );
}
