import { Prisma, PrismaClient } from "@prisma/client";

type CreateOrderFromCartInput = {
  clientUserId: number;
  cartItemIds?: number[];
};

type SellerShippingSettings = {
  shippingPrice: number;
  freeShippingThreshold: number | null;
};

const roundCurrency = (value: number) =>
  Number.isFinite(value) ? Number(value.toFixed(2)) : 0;

const calculateSellerShippingPrice = ({
  subtotalProducts,
  hasShippableItems,
  sellerSettings,
}: {
  subtotalProducts: number;
  hasShippableItems: boolean;
  sellerSettings: SellerShippingSettings;
}) => {
  /**
   * Shipping is charged once per seller.
   * - Never charge shipping if all items are non-shippable.
   * - Free shipping applies when subtotal reaches the seller threshold.
   */
  if (!hasShippableItems) return 0;

  if (
    sellerSettings.freeShippingThreshold !== null &&
    subtotalProducts >= sellerSettings.freeShippingThreshold
  ) {
    return 0;
  }

  return Math.max(0, sellerSettings.shippingPrice);
};

const normalizeSellerShippingSettings = (
  row: { shippingPrice?: Prisma.Decimal | null; freeShippingThreshold?: Prisma.Decimal | null } | null
): SellerShippingSettings => ({
  shippingPrice: roundCurrency(Number(row?.shippingPrice ?? 0)),
  freeShippingThreshold:
    row?.freeShippingThreshold === null || row?.freeShippingThreshold === undefined
      ? null
      : roundCurrency(Number(row.freeShippingThreshold)),
});

export const createOrderFromCart = async (
  prisma: PrismaClient,
  { clientUserId, cartItemIds }: CreateOrderFromCartInput
) =>
  prisma.$transaction(async (tx) => {
    const cartItems = await tx.cartItem.findMany({
      where: {
        userId: clientUserId,
        ...(cartItemIds?.length ? { id: { in: cartItemIds } } : {}),
      },
      include: {
        variant: {
          include: {
            listing: true,
          },
        },
      },
    });

    if (cartItems.length === 0) {
      throw new Error("Aucun article sélectionné");
    }

    const sellerIds = Array.from(
      new Set(cartItems.map((item) => item.variant.listing.sellerId))
    );

    const sellerRows = await tx.seller.findMany({
      where: { userId: { in: sellerIds } },
      select: { userId: true, shippingPrice: true, freeShippingThreshold: true },
    });

    const sellerSettingsByUserId = new Map(
      sellerRows.map((row) => [
        row.userId,
        normalizeSellerShippingSettings({
          shippingPrice: row.shippingPrice,
          freeShippingThreshold: row.freeShippingThreshold,
        }),
      ])
    );

    const sellerBuckets = new Map<number, typeof cartItems>();
    for (const item of cartItems) {
      const sellerId = item.variant.listing.sellerId;
      const bucket = sellerBuckets.get(sellerId) ?? [];
      bucket.push(item);
      sellerBuckets.set(sellerId, bucket);
    }

    const sellerPayloads = Array.from(sellerBuckets.entries()).map(
      ([sellerId, items]) => {
        const subtotalProducts = roundCurrency(
          items.reduce(
            (sum, item) => sum + Number(item.variant.listing.price) * item.quantity,
            0
          )
        );

        const hasShippableItems = items.some(
          (item) => item.variant.listing.shippingEnabled
        );

        const sellerSettings =
          sellerSettingsByUserId.get(sellerId) ??
          normalizeSellerShippingSettings(null);

        const shippingPrice = calculateSellerShippingPrice({
          subtotalProducts,
          hasShippableItems,
          sellerSettings,
        });

        const totalAmount = roundCurrency(subtotalProducts + shippingPrice);

        return {
          sellerId,
          subtotalProducts,
          shippingPrice,
          totalAmount,
          items,
        };
      }
    );

    const orderTotal = roundCurrency(
      sellerPayloads.reduce((sum, payload) => sum + payload.totalAmount, 0)
    );

    const order = await tx.order.create({
      data: {
        clientUserId,
        totalAmount: new Prisma.Decimal(orderTotal),
        status: "pending",
      },
    });

    const sellerOrders = [] as Array<{ id: number } & typeof sellerPayloads[number]>;

    for (const payload of sellerPayloads) {
      const sellerOrder = await tx.sellerOrder.create({
        data: {
          orderId: order.id,
          sellerUserId: payload.sellerId,
          shippingPrice: new Prisma.Decimal(payload.shippingPrice),
          subtotalProducts: new Prisma.Decimal(payload.subtotalProducts),
          totalAmount: new Prisma.Decimal(payload.totalAmount),
          status: "pending",
          receptionMode: "retrait",
        },
      });

      for (const item of payload.items) {
        await tx.orderItem.create({
          data: {
            sellerOrderId: sellerOrder.id,
            variantId: item.variantId,
            quantity: item.quantity,
            unitPrice: new Prisma.Decimal(item.variant.listing.price),
            totalPrice: new Prisma.Decimal(
              roundCurrency(Number(item.variant.listing.price) * item.quantity)
            ),
          },
        });
      }

      sellerOrders.push({ ...payload, id: sellerOrder.id });
    }

    await tx.cartItem.deleteMany({
      where: {
        id: { in: cartItems.map((item) => item.id) },
      },
    });

    return { order, sellerOrders };
  });
