import { Order, OrderItem } from "@/src/models/Order";

type Props = {
  orders: Order[];
  statusLabel: (s: string) => string;
  formatAmount: (n?: number | null) => string;
  formatOrderDate: (d?: string | null) => string;
};

type VendorGroup = {
  id: string;
  name: string;
  status: string;
  orders: Order[];
  items: OrderItem[];
  itemsSubtotal: number;
  shippingTotal: number;
  totalAmount: number;
};

type OrderGroup = {
  id: string;
  reference: string;
  createdAt?: string | null;
  totalAmount: number;
  vendors: VendorGroup[];
};

const getOrderReference = (order: Order) =>
  order.orderReference ?? `ORD-${order.id}`;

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

const getItemLabel = (item: OrderItem) => {
  const sizeLabel = item.size ? item.size : null;
  const colorLabel = item.color?.name ? item.color.name : null;
  const variantLabel = [sizeLabel, colorLabel].filter(Boolean).join(" / ");

  return variantLabel
    ? `${item.listingTitle} (${variantLabel})`
    : item.listingTitle;
};

const sumItemsSubtotal = (items: OrderItem[]) =>
  items.reduce(
    (total, item) =>
      total +
      (item.totalPrice ?? Number(item.unitPrice ?? 0) * Number(item.quantity ?? 0)),
    0
  );

const getItemTotal = (item: OrderItem) =>
  item.totalPrice ?? Number(item.unitPrice ?? 0) * Number(item.quantity ?? 0);

const formatCurrency = (formatAmount: Props["formatAmount"], value: number) =>
  `${formatAmount(value)} €`;

const buildOrderGroups = (orders: Order[]): OrderGroup[] => {
  const groups = new Map<string, OrderGroup>();

  orders.forEach((order) => {
    const reference = getOrderReference(order);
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
    const reference = getOrderReference(order);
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

export function OrdersList({
  orders,
  statusLabel,
  formatAmount,
  formatOrderDate,
}: Props) {
  const groupedOrders = buildOrderGroups(orders);

  return (
    <div className="space-y-4">
      {groupedOrders.map((orderGroup) => (
        <details
          key={orderGroup.id}
          className="rounded-lg border border-neutral-200 bg-white shadow-sm"
        >
          <summary className="cursor-pointer select-none px-4 py-3 text-sm font-semibold text-neutral-800">
            <span className="flex flex-wrap items-center gap-2">
              <span>
                Commande #{orderGroup.reference} — Date :{" "}
                {formatOrderDate(orderGroup.createdAt)} TOTAL :{" "}
                {formatCurrency(formatAmount, orderGroup.totalAmount)}
              </span>
            </span>
          </summary>
          <div className="border-t border-neutral-100 px-4 py-3 space-y-3">
            {orderGroup.vendors.map((vendor) => (
              <details
                key={vendor.id}
                className="rounded-md border border-neutral-200 bg-neutral-50"
              >
                <summary className="cursor-pointer select-none px-4 py-3 text-sm font-medium text-neutral-800">
                  Vendeur : {vendor.name} — Statut :{" "}
                  {statusLabel(vendor.status)} Total vendeur :{" "}
                  {formatCurrency(formatAmount, vendor.totalAmount)}
                </summary>
                <div className="border-t border-neutral-200 px-4 py-3 text-sm text-neutral-700">
                  <ul className="space-y-2">
                    {vendor.items.map((item, index) => (
                      <li key={`${item.listingId}-${index}`} className="flex justify-between">
                        <span>{getItemLabel(item)}</span>
                        <span>
                          x{item.quantity} {formatCurrency(formatAmount, getItemTotal(item))}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 space-y-1 border-t border-neutral-200 pt-3 text-sm">
                    <div className="flex justify-between font-medium">
                      <span>Sous-total articles :</span>
                      <span>
                        {formatCurrency(formatAmount, vendor.itemsSubtotal)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Livraison :</span>
                      <span>
                        {formatCurrency(formatAmount, vendor.shippingTotal)}
                      </span>
                    </div>
                  </div>
                </div>
              </details>
            ))}
          </div>
        </details>
      ))}
    </div>
  );
}
