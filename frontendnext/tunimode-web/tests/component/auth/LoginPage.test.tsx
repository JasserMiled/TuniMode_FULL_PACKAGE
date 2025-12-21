import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";

import LoginPage from "@/app/auth/login/page";
import { useAuth } from "@/src/context/AuthContext";

jest.mock("@/src/context/AuthContext");

const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

describe("LoginPage component", () => {
  it("shows errors when credentials are rejected", async () => {
    const login = jest.fn().mockResolvedValue(false);
    mockUseAuth.mockReturnValue({
      user: null,
      isAuthLoading: false,
      loading: false,
      login,
      logout: jest.fn(),
      register: jest.fn(),
      refreshUser: jest.fn(),
    });

    render(<LoginPage />);

    await userEvent.type(screen.getByPlaceholderText(/Email/i), "bad@example.com");
    await userEvent.type(screen.getByPlaceholderText(/Mot de passe/i), "wrong");
    await userEvent.click(screen.getByRole("button", { name: /Se connecter/i }));

    expect(login).toHaveBeenCalledWith("bad@example.com", "wrong");
    expect(await screen.findByText(/Identifiants invalides/i)).toBeInTheDocument();
  });

  it("disables the submit button while loading", async () => {
    mockUseAuth.mockReturnValue({
      user: null,
      isAuthLoading: false,
      loading: true,
      login: jest.fn(),
      logout: jest.fn(),
      register: jest.fn(),
      refreshUser: jest.fn(),
    });

    render(<LoginPage />);

    expect(screen.getByRole("button", { name: /Connexion\.\.\./i })).toBeDisabled();
  });
});
