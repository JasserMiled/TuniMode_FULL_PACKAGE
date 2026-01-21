import React from "react";
import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";

import OrderModal from "@/src/orders/components/OrderModal/OrderModal";
import { listingFixture } from "@/tests/fixtures";

describe("OrderModal", () => {
  const baseProps = {
    isOpen: true,
    listing: listingFixture,
    orderQuantity: 1,
    selectedSize: null as string | null,
    selectedColor: null as string | null,
    setOrderQuantity: jest.fn(),
    setSelectedSize: jest.fn(),
    setSelectedColor: jest.fn(),
    deliveryMode: "retrait" as const,
    setDeliveryMode: jest.fn(),
    deliveryAddress: "",
    setDeliveryAddress: jest.fn(),
    deliveryPhone: "",
    setDeliveryPhone: jest.fn(),
    hasProfileContact: true,
    useProfileContact: false,
    toggleProfileContact: jest.fn(),
    isSubmitting: false,
    onClose: jest.fn(),
    onSubmit: jest.fn((e: React.FormEvent) => e.preventDefault()),
  };

  it("allows selecting sizes and quantities", async () => {
    render(<OrderModal {...baseProps} />);

    await userEvent.type(
      screen.getByLabelText(/Quantité/i),
      "{backspace}3"
    );
    await userEvent.click(screen.getByLabelText("M"));

    expect(baseProps.setOrderQuantity).toHaveBeenCalledWith(3);
    expect(baseProps.setSelectedSize).toHaveBeenCalledWith("M");
  });

  it("shows delivery fields when livraison is selected", async () => {
    render(<OrderModal {...baseProps} />);

    await userEvent.click(screen.getByLabelText(/Livraison/i));

    expect(baseProps.setDeliveryMode).toHaveBeenCalledWith("livraison");
    expect(
      screen.getByPlaceholderText(/Saisissez votre adresse/i)
    ).toBeInTheDocument();

    await userEvent.type(
      screen.getByPlaceholderText(/Saisissez votre adresse/i),
      "10 rue des Tests"
    );
    await userEvent.type(
      screen.getByPlaceholderText(/Saisissez votre numéro/i),
      "12345678"
    );

    expect(baseProps.setDeliveryAddress).toHaveBeenCalled();
    expect(baseProps.setDeliveryPhone).toHaveBeenCalled();
  });

  it("submits the order form", async () => {
    render(<OrderModal {...baseProps} />);

    await userEvent.click(screen.getByRole("button", { name: /Valider/i }));

    expect(baseProps.onSubmit).toHaveBeenCalled();
  });
});
