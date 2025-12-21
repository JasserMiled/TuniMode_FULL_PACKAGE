import userEvent from "@testing-library/user-event";
import { screen, waitFor } from "@testing-library/react";

import OrderRequestsPage from "@/app/dashboard/orders/requests/page";
import { useAuth } from "@/src/context/AuthContext";
import { ordersClient } from "@/src/services/ordersClient";
import { renderWithQueryClient } from "@/tests/test-utils";
import { sellerOrder, sellerUser } from "@/tests/fixtures";

jest.mock("@/src/context/AuthContext");
jest.mock("@/src/services/ordersClient");

const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;
const mockOrdersClient = ordersClient as jest.Mocked<typeof ordersClient>;

describe("Seller order status flow", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseAuth.mockReturnValue({
      user: sellerUser,
      isAuthLoading: false,
      loading: false,
      login: jest.fn(),
      logout: jest.fn(),
      register: jest.fn(),
      refreshUser: jest.fn(),
    });

    mockOrdersClient.fetchSellerOrders.mockResolvedValue([sellerOrder]);
    mockOrdersClient.updateSellerOrderStatus.mockResolvedValue({
      ...sellerOrder,
      status: "confirmed",
    });
  });

  it("allows confirming an order and refetches data", async () => {
    renderWithQueryClient(<OrderRequestsPage />);

    expect(await screen.findByText(sellerOrder.listingTitle!)).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /Accepter/i }));

    await waitFor(() =>
      expect(mockOrdersClient.updateSellerOrderStatus).toHaveBeenCalledWith(
        sellerOrder.id,
        "confirmed"
      )
    );

    expect(mockOrdersClient.fetchSellerOrders).toHaveBeenCalledTimes(2);
  });

  it("surfaces API errors when status update fails", async () => {
    mockOrdersClient.updateSellerOrderStatus.mockRejectedValue(
      new Error("Mise à jour impossible")
    );

    renderWithQueryClient(<OrderRequestsPage />);

    await userEvent.click(await screen.findByRole("button", { name: /Accepter/i }));

    expect(
      await screen.findByText(/Mise à jour impossible/i)
    ).toBeInTheDocument();
  });
});
