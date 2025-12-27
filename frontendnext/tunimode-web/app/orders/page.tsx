import { Protected } from "@/src/components/app/Protected";
import OrdersPageContent from "./OrdersPageContent";

export default function OrdersPage() {
  return (
    <Protected>
      <OrdersPageContent />
    </Protected>
  );
}
