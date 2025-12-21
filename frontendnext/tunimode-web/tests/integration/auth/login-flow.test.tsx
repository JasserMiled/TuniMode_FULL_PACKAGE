import userEvent from "@testing-library/user-event";
import { render, screen, waitFor } from "@testing-library/react";

import LoginPage from "@/app/auth/login/page";
import { useAuth } from "@/src/context/AuthContext";
import { mockRouter } from "@/tests/mocks/next-navigation";

jest.mock("@/src/context/AuthContext");

const mockUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

describe("Login flow", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("redirects after a successful login", async () => {
    const login = jest.fn().mockResolvedValue(true);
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

    await userEvent.type(screen.getByPlaceholderText(/Email/i), "demo@example.com");
    await userEvent.type(screen.getByPlaceholderText(/Mot de passe/i), "password");
    await userEvent.click(screen.getByRole("button", { name: /Se connecter/i }));

    await waitFor(() => expect(login).toHaveBeenCalled());
    expect(mockRouter.push).toHaveBeenCalledWith("/");
  });

  it("stays on the page when login fails", async () => {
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

    await userEvent.type(screen.getByPlaceholderText(/Email/i), "demo@example.com");
    await userEvent.type(screen.getByPlaceholderText(/Mot de passe/i), "bad");
    await userEvent.click(screen.getByRole("button", { name: /Se connecter/i }));

    expect(await screen.findByText(/Identifiants invalides/i)).toBeInTheDocument();
    expect(mockRouter.push).not.toHaveBeenCalled();
  });
});
