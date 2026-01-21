import userEvent from "@testing-library/user-event";
import { render, screen, waitFor } from "@testing-library/react";

import NewListingModal from "@/src/components/listings/new/NewListingModal";
import { useAuth } from "@/src/context/AuthContext";
import { listingsClient } from "@/src/services/listingsClient";
import { uploadImage } from "@/src/services/uploadService";
import { sellerUser } from "@/tests/fixtures";

jest.mock("@/src/context/AuthContext");
jest.mock("@/src/services/listingsClient");
jest.mock("@/src/services/uploadService");

const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;
const mockListingsClient = listingsClient as jest.Mocked<typeof listingsClient>;
const mockUploadImage = uploadImage as jest.MockedFunction<typeof uploadImage>;

describe("NewListingModal", () => {
  beforeEach(() => {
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
      { id: 1, name: "Bleu", hex_code: "#0000ff" },
    ]);
    mockListingsClient.fetchSizesForCategory.mockResolvedValue(["M", "L"]);
    mockListingsClient.createListing.mockResolvedValue(true);
    mockUploadImage.mockResolvedValue("https://example.com/image.jpg");
  });

  it("validates pricing and shows an error for invalid values", async () => {
    render(
      <NewListingModal open onClose={jest.fn()} />
    );

    await userEvent.type(screen.getByLabelText(/Titre/i), "Robe test");
    await userEvent.type(screen.getByLabelText(/Description/i), "Belle robe");
    await userEvent.type(screen.getByLabelText(/Prix/i), "-10");

    await userEvent.click(
      screen.getByRole("button", { name: /Publier l'annonce/i })
    );

    expect(
      await screen.findByText(/prix valide/i)
    ).toBeInTheDocument();
    expect(mockListingsClient.createListing).not.toHaveBeenCalled();
  });

  it("submits a listing when the form is complete", async () => {
    const onSuccess = jest.fn();

    render(
      <NewListingModal open onClose={jest.fn()} onSuccess={onSuccess} />
    );

    await waitFor(() =>
      expect(mockListingsClient.fetchCategoryTree).toHaveBeenCalled()
    );
    await userEvent.type(screen.getByLabelText(/Titre/i), "Robe test");
    await userEvent.type(screen.getByLabelText(/Description/i), "Belle robe");
    await userEvent.type(screen.getByLabelText(/Prix/i), "150");
    await userEvent.type(screen.getByLabelText(/Ville/i), "Tunis");

    await userEvent.selectOptions(
      screen.getByLabelText(/Catégorie/i),
      "1"
    );

    await waitFor(() =>
      expect(mockListingsClient.fetchSizesForCategory).toHaveBeenCalledWith(1)
    );

    await userEvent.click(screen.getByRole("button", { name: "M" }));
    await userEvent.click(screen.getByRole("button", { name: "Bleu" }));

    await userEvent.click(
      screen.getByRole("button", { name: /Publier l'annonce/i })
    );

    await waitFor(() => expect(mockListingsClient.createListing).toHaveBeenCalled());
    expect(mockListingsClient.createListing).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Robe test",
        price: 150,
        categoryId: 1,
        colors: [1],
        sizes: ["M"],
        pickupOnSite: true,
      })
    );
    expect(onSuccess).toHaveBeenCalled();
  });
});
