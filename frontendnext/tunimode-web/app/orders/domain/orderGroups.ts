import { Order, OrderItem } from "@/src/models/Order";

export type VendorGroup = {
  id: string;
  name: string;
  status: string;
  orders: Order[];
  items: OrderItem[];
  itemsSubtotal: number;
  shippingTotal: number;
  totalAmount: number;
};

export type OrderGroup = {
  id: string;
  reference: string;
  createdAt?: string | null;
  totalAmount: number;
  vendors: VendorGroup[];
};

const getOrderReference = (order: Order, isSellerView: boolean) => {
  if (isSellerView) {
    return (
      order.sellerOrderReference ??
      order.orderReference ??
      `ORD-${order.id}`
    );
  }

  return order.orderReference ?? `ORD-${order.id}`;
};

const toOrderItems = (order: Order): OrderItem[] => {
  if (order.items && order.items.length > 0) {
    return order.items;
  }

  return [
    {
      variantId: order.listingId,
      listingId: order.listingId,
      listingTitle: order.listingTitle,
      listingReferenceCode: order.listingReferenceCode,
      quantity: order.quantity,
      unitPrice: order.totalAmount,
      totalPrice: order.totalAmount,
      color: order.color,
      size: order.size,
    },
  ];
};

const sumItemsSubtotal = (items: OrderItem[]) =>
  items.reduce(
    (total, item) =>
      total +
      (item.totalPrice ??
        Number(item.unitPrice ?? 0) * Number(item.quantity ?? 0)),
    0
  );

export const buildOrderGroups = (
  orders: Order[],
  isSellerView: boolean
): OrderGroup[] => {
  const groups = new Map<string, OrderGroup>();

  orders.forEach((order) => {
    const reference = getOrderReference(order, isSellerView);
    const groupId = reference;
    const existing = groups.get(groupId);

    if (!existing) {
      groups.set(groupId, {
        id: groupId,
        reference,
        createdAt: order.createdAt,
        totalAmount: order.totalAmount ?? 0,
        vendors: [],
      });
    } else {
      existing.totalAmount += order.totalAmount ?? 0;
      if (!existing.createdAt) {
        existing.createdAt = order.createdAt;
      }
    }
  });

  orders.forEach((order) => {
    const reference = getOrderReference(order, isSellerView);
    const group = groups.get(reference);
    if (!group) return;

    const vendorId = order.sellerId ? String(order.sellerId) : order.sellerName ?? reference;
    const vendorName = order.sellerName ?? "Vendeur";
    const vendorGroup = group.vendors.find((vendor) => vendor.id === vendorId);
    const orderItems = toOrderItems(order);
    const itemsSubtotal = sumItemsSubtotal(orderItems);
    const shippingTotal = Number(order.shippingPrice ?? 0);
    const totalAmount = Number(order.totalAmount ?? 0);

    if (vendorGroup) {
      vendorGroup.orders.push(order);
      vendorGroup.items.push(...orderItems);
      vendorGroup.itemsSubtotal += itemsSubtotal;
      vendorGroup.shippingTotal += shippingTotal;
      vendorGroup.totalAmount += totalAmount;
      return;
    }

    group.vendors.push({
      id: vendorId,
      name: vendorName,
      status: order.status,
      orders: [order],
      items: [...orderItems],
      itemsSubtotal,
      shippingTotal,
      totalAmount,
    });
  });

  return Array.from(groups.values());
};
