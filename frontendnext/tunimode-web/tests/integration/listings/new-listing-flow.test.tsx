import userEvent from "@testing-library/user-event";
import { render, screen, waitFor } from "@testing-library/react";

import NewListingModal from "@/src/components/listings/new/NewListingModal";
import { useAuth } from "@/src/context/AuthContext";
import { listingsClient } from "@/src/services/listingsClient";
import { sellerUser } from "@/tests/fixtures";
import { mockRouter } from "@/tests/mocks/next-navigation";

jest.mock("@/src/context/AuthContext");
jest.mock("@/src/services/listingsClient");

const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;
const mockListingsClient = listingsClient as jest.Mocked<typeof listingsClient>;

describe("Listing creation flow", () => {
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

    mockListingsClient.fetchCategoryTree.mockResolvedValue([
      { id: 1, name: "Vêtements", slug: "vetements", children: [] },
    ]);
    mockListingsClient.fetchColors.mockResolvedValue([
      { id: 1, name: "Rouge", hex_code: "#ff0000" },
    ]);
    mockListingsClient.fetchSizesForCategory.mockResolvedValue(["M"]);
    mockListingsClient.createListing.mockResolvedValue(true);
  });

  it("routes to the listings dashboard after a successful creation", async () => {
    render(<NewListingModal open onClose={jest.fn()} />);

    await waitFor(() =>
      expect(mockListingsClient.fetchCategoryTree).toHaveBeenCalled()
    );

    await userEvent.type(screen.getByLabelText(/Titre/i), "Chemise");
    await userEvent.type(screen.getByLabelText(/Description/i), "Chemise légère");
    await userEvent.type(screen.getByLabelText(/Prix/i), "99");
    await userEvent.selectOptions(screen.getByLabelText(/Catégorie/i), "1");
    await userEvent.click(screen.getByRole("button", { name: "M" }));
    await userEvent.click(screen.getByRole("button", { name: "Rouge" }));

    await userEvent.click(
      screen.getByRole("button", { name: /Publier l'annonce/i })
    );

    await waitFor(() => expect(mockListingsClient.createListing).toHaveBeenCalled());
    expect(mockRouter.push).toHaveBeenCalledWith("/dashboard/listings");
  });

  it("surfaces category loading errors", async () => {
    mockListingsClient.fetchCategoryTree.mockRejectedValue(
      new Error("Erreur réseau")
    );

    render(<NewListingModal open onClose={jest.fn()} />);

    expect(
      await screen.findByText(/Impossible de charger les catégories/i)
    ).toBeInTheDocument();
  });
});
